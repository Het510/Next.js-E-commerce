import "server-only";
import mongoose, { type ClientSession } from "mongoose";
import { connectDB } from "@/lib/db";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { calculateShippingFee } from "@/lib/format";
import {
  canAdminTransition,
  canUserTransition,
  STATUSES_REQUIRING_REASON,
  STOCK_RESTORING_STATUSES,
} from "@/lib/order-status";
import { formatVariantLabel, resolveAvailableStock } from "@/lib/services/cart.service";
import { ServiceError } from "@/lib/services/errors";
import type { CheckoutInput } from "@/lib/validations/order.schema";
import type { AuthenticatedActor } from "@/lib/auth-guards";
import type { OrderDTO, OrderStatus, PaginatedResult } from "@/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeOrder(doc: any): OrderDTO {
  return {
    _id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    userId: doc.userId.toString(),
    customerEmail: doc.customerEmail,
    customerName: doc.customerName,
    items: (doc.items || []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (item: any) => ({
        productId: item.productId.toString(),
        name: item.name,
        slug: item.slug,
        image: item.image,
        price: Number(item.price),
        variant: item.variant || "",
        quantity: Number(item.quantity),
      })
    ),
    shippingAddress: {
      fullName: doc.shippingAddress.fullName,
      phone: doc.shippingAddress.phone,
      address: doc.shippingAddress.address,
      city: doc.shippingAddress.city,
      state: doc.shippingAddress.state,
      pincode: doc.shippingAddress.pincode,
    },
    paymentMethod: doc.paymentMethod || "COD",
    subtotal: Number(doc.subtotal),
    shippingFee: Number(doc.shippingFee),
    total: Number(doc.total),
    status: doc.status as OrderStatus,
    statusHistory: (doc.statusHistory || []).map(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (entry: any) => ({
        status: entry.status as OrderStatus,
        reason: entry.reason || undefined,
        updatedBy: entry.updatedBy ? entry.updatedBy.toString() : undefined,
        updatedByRole: entry.updatedByRole || undefined,
        timestamp: entry.timestamp
          ? new Date(entry.timestamp).toISOString()
          : new Date().toISOString(),
      })
    ),
    deliveredAt: doc.deliveredAt ? new Date(doc.deliveredAt).toISOString() : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

function generateOrderNumber(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `ORD-${y}${m}${d}-${rand}`;
}

async function runWithTransactionFallback<T>(
  work: (session: ClientSession | null) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();
  try {
    let result!: T;
    await session.withTransaction(async () => {
      result = await work(session);
    });
    return result;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "";
    const code = (err as { code?: number })?.code;
    const isUnsupportedTx =
      code === 20 ||
      message.includes("Transaction numbers are only allowed on a replica set") ||
      message.includes("does not support transactions");

    if (isUnsupportedTx) {
      return await work(null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

async function adjustStockForOrderItems(
  items: IOrder["items"],
  direction: "decrement" | "increment",
  session: ClientSession | null
): Promise<void> {
  const sign = direction === "decrement" ? -1 : 1;

  for (const item of items) {
    const product = await Product.findById(item.productId).session(session);
    if (!product) {
      if (direction === "decrement") {
        throw new ServiceError(`Product "${item.name}" is no longer available.`, 400);
      }
      continue;
    }

    if (direction === "decrement") {
      if (!product.isActive || product.isDeleted) {
        throw new ServiceError(`"${product.name}" is currently unavailable.`, 400);
      }
      const available = resolveAvailableStock(product, item.variant);
      if (available < item.quantity) {
        throw new ServiceError(
          `Insufficient stock for "${product.name}". Only ${available} available.`,
          409
        );
      }
    }

    const updatedVariants = [...(product.variants || [])];
    if (item.variant && updatedVariants.length > 0) {
      const targetNorm = item.variant.trim().toLowerCase();
      const idx = updatedVariants.findIndex(
        (v) =>
          formatVariantLabel(v).toLowerCase() === targetNorm ||
          v.value.toLowerCase() === targetNorm
      );
      if (idx >= 0) {
        const nextVariantStock = updatedVariants[idx].stock + sign * item.quantity;
        if (direction === "decrement" && nextVariantStock < 0) {
          throw new ServiceError(
            `Insufficient stock for "${product.name}" (${item.variant}).`,
            409
          );
        }
        updatedVariants[idx] = {
          name: updatedVariants[idx].name,
          value: updatedVariants[idx].value,
          stock: Math.max(0, nextVariantStock),
        };
      }
    }

    const filter: Record<string, unknown> = { _id: product._id };
    if (direction === "decrement") {
      filter.stock = { $gte: item.quantity };
      filter.isActive = true;
      filter.isDeleted = { $ne: true };
    }

    const updated = await Product.findOneAndUpdate(
      filter,
      {
        $inc: { stock: sign * item.quantity },
        $set: { variants: updatedVariants },
      },
      { returnDocument: "after", session: session ?? undefined }
    );

    if (!updated && direction === "decrement") {
      throw new ServiceError(
        `Insufficient stock for "${product.name}" due to concurrent purchase.`,
        409
      );
    }
  }
}

export async function createCodOrder(
  userId: string,
  shippingAddress: CheckoutInput
): Promise<OrderDTO> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    throw new ServiceError("Invalid user session.", 401);
  }

  return runWithTransactionFallback(async (session) => {
    const user = await User.findById(userId).session(session);
    if (!user) {
      throw new ServiceError("User account not found.", 404);
    }

    const cart = await Cart.findOne({ userId }).session(session);
    if (!cart || !cart.items || cart.items.length === 0) {
      throw new ServiceError("Your cart is empty.", 400);
    }

    const productIds = cart.items.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } }).session(session);
    const productMap = new Map(products.map((p) => [p._id.toString(), p]));

    const orderItems: IOrder["items"] = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const product = productMap.get(cartItem.productId.toString());
      if (!product || !product.isActive || product.isDeleted) {
        throw new ServiceError(
          "One or more items in your cart are no longer available. Please review your cart.",
          400
        );
      }

      const available = resolveAvailableStock(product, cartItem.variant);
      if (available < cartItem.quantity) {
        throw new ServiceError(
          `Only ${available} unit(s) available for "${product.name}".`,
          409
        );
      }

      const unitPrice = Number(product.price);
      subtotal += unitPrice * cartItem.quantity;

      orderItems.push({
        productId: product._id,
        name: product.name,
        slug: product.slug,
        image: product.images[0] || "",
        price: unitPrice,
        variant: cartItem.variant || "",
        quantity: cartItem.quantity,
      });
    }

    subtotal = Number(subtotal.toFixed(2));
    const shippingFee = calculateShippingFee(subtotal);
    const total = Number((subtotal + shippingFee).toFixed(2));

    // Reduce product stock atomically
    await adjustStockForOrderItems(orderItems, "decrement", session);

    const now = new Date();
    const orderDocs = await Order.create(
      [
        {
          orderNumber: generateOrderNumber(),
          userId: user._id,
          customerEmail: user.email,
          customerName: user.name,
          items: orderItems,
          shippingAddress,
          paymentMethod: "COD",
          subtotal,
          shippingFee,
          total,
          status: "PENDING",
          statusHistory: [
            {
              status: "PENDING",
              reason: "Order placed via Cash on Delivery.",
              updatedBy: user._id,
              updatedByRole: user.role,
              timestamp: now,
            },
          ],
        },
      ],
      { session: session ?? undefined }
    );

    // Clear database cart after successful order creation
    await Cart.updateOne(
      { _id: cart._id },
      { $set: { items: [] } },
      { session: session ?? undefined }
    );

    return serializeOrder(orderDocs[0]);
  });
}

export async function transitionOrderStatus(params: {
  orderId: string;
  targetStatus: OrderStatus;
  reason?: string;
  actor: AuthenticatedActor;
}): Promise<OrderDTO> {
  await connectDB();

  const { orderId, targetStatus, reason, actor } = params;
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Invalid order ID.", 400);
  }

  const trimmedReason = reason?.trim() || "";
  if (STATUSES_REQUIRING_REASON.has(targetStatus) && trimmedReason.length < 3) {
    throw new ServiceError(
      `A reason (at least 3 characters) is required when setting status to ${targetStatus}.`,
      400,
      { reason: ["Please provide a reason (minimum 3 characters)."] }
    );
  }

  return runWithTransactionFallback(async (session) => {
    const order = await Order.findById(orderId).session(session);
    if (!order) {
      throw new ServiceError("Order not found.", 404);
    }

    const isOwner = order.userId.toString() === actor.id;
    const isAdmin = actor.role === "ADMIN";

    if (!isOwner && !isAdmin) {
      throw new ServiceError("You are not authorized to access this order.", 403);
    }

    const currentStatus = order.status as OrderStatus;
    const permission = isAdmin
      ? canAdminTransition(currentStatus, targetStatus)
      : canUserTransition(currentStatus, targetStatus, order.deliveredAt);

    if (!permission.allowed) {
      throw new ServiceError(
        permission.reason || `Cannot transition order from ${currentStatus} to ${targetStatus}.`,
        400
      );
    }

    const now = new Date();
    const updatePayload: Record<string, unknown> = {
      $set: {
        status: targetStatus,
        ...(targetStatus === "DELIVERED" ? { deliveredAt: now } : {}),
      },
      $push: {
        statusHistory: {
          status: targetStatus,
          reason: trimmedReason || undefined,
          updatedBy: new mongoose.Types.ObjectId(actor.id),
          updatedByRole: actor.role,
          timestamp: now,
        },
      },
    };

    // Optimistic concurrency guard: only update if status has NOT changed concurrently
    const updatedOrder = await Order.findOneAndUpdate(
      { _id: order._id, status: currentStatus },
      updatePayload,
      { returnDocument: "after", session: session ?? undefined }
    );

    if (!updatedOrder) {
      throw new ServiceError(
        "Order status was updated concurrently. Please refresh and try again.",
        409
      );
    }

    // Restore stock for CANCELLED, REJECTED, and RETURNED
    if (STOCK_RESTORING_STATUSES.has(targetStatus)) {
      await adjustStockForOrderItems(updatedOrder.items, "increment", session);
    }

    // Revenue ledger rules with idempotency protection
    if (targetStatus === "DELIVERED") {
      await RevenueEntry.updateOne(
        { orderId: updatedOrder._id, type: "SALE" },
        {
          $setOnInsert: {
            orderId: updatedOrder._id,
            orderNumber: updatedOrder.orderNumber,
            type: "SALE",
            amount: Number(updatedOrder.total),
            occurredAt: now,
          },
        },
        { upsert: true, session: session ?? undefined }
      );
    } else if (targetStatus === "RETURNED") {
      await RevenueEntry.updateOne(
        { orderId: updatedOrder._id, type: "REFUND" },
        {
          $setOnInsert: {
            orderId: updatedOrder._id,
            orderNumber: updatedOrder.orderNumber,
            type: "REFUND",
            amount: -Math.abs(Number(updatedOrder.total)),
            occurredAt: now,
          },
        },
        { upsert: true, session: session ?? undefined }
      );
    }

    return serializeOrder(updatedOrder);
  });
}

export async function getOrdersForUser(
  userId: string,
  page = 1,
  limit = 10
): Promise<PaginatedResult<OrderDTO>> {
  await connectDB();
  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return {
      items: [],
      total: 0,
      page: safePage,
      limit: safeLimit,
      totalPages: 1,
    };
  }

  const query = { userId };
  const [docs, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Order.countDocuments(query),
  ]);

  return {
    items: docs.map(serializeOrder),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.max(1, Math.ceil(total / safeLimit)),
  };
}

export async function getOrderByIdForActor(
  orderId: string,
  actor: AuthenticatedActor
): Promise<OrderDTO> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Invalid order ID.", 400);
  }

  const order = await Order.findById(orderId).lean();
  if (!order) {
    throw new ServiceError("Order not found.", 404);
  }

  if (actor.role !== "ADMIN" && order.userId.toString() !== actor.id) {
    throw new ServiceError("You are not authorized to view this order.", 403);
  }

  return serializeOrder(order);
}

export async function getAdminOrders(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<OrderDTO>> {
  await connectDB();

  const page = Math.max(1, Number(params.page || 1));
  const limit = Math.min(50, Math.max(1, Number(params.limit || 12)));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};

  if (params.status && params.status !== "ALL") {
    query.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const escaped = params.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [{ orderNumber: regex }, { customerEmail: regex }, { customerName: regex }];
  }

  const [docs, total] = await Promise.all([
    Order.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(query),
  ]);

  return {
    items: docs.map(serializeOrder),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
