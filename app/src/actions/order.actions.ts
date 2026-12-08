"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser, requireAuthenticatedUser } from "@/lib/auth-guards";
import { handleActionError } from "@/actions/action-utils";
import {
  createCodOrder,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import {
  checkoutSchema,
  orderStatusUpdateSchema,
  type CheckoutInput,
} from "@/lib/validations/order.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";
import type { ActionResult, OrderDTO, OrderStatus } from "@/types";

export async function placeOrderAction(
  input: CheckoutInput
): Promise<ActionResult<OrderDTO>> {
  try {
    const actor = await requireAuthenticatedUser();
    const parsed = checkoutSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        error: "Please review your shipping details.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const order = await createCodOrder(actor.id, parsed.data);

    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Order placed successfully with Cash on Delivery.",
      data: order,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function userUpdateOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
): Promise<ActionResult<OrderDTO>> {
  try {
    const actor = await requireAuthenticatedUser();
    const parsed = orderStatusUpdateSchema.safeParse({
      status: targetStatus,
      reason,
    });
    if (!parsed.success) {
      return {
        success: false,
        error: "Invalid order update request.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const order = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.status as OrderStatus,
      reason: parsed.data.reason,
      actor,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return {
      success: true,
      message: `Order status updated to ${order.status}.`,
      data: order,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function adminUpdateOrderStatusAction(
  orderId: string,
  targetStatus: OrderStatus,
  reason?: string
): Promise<ActionResult<OrderDTO>> {
  try {
    const actor = await requireAdminUser();
    const parsed = orderStatusUpdateSchema.safeParse({
      status: targetStatus,
      reason,
    });
    if (!parsed.success) {
      return {
        success: false,
        error: "Invalid order status update.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const order = await transitionOrderStatus({
      orderId,
      targetStatus: parsed.data.status as OrderStatus,
      reason: parsed.data.reason,
      actor,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);

    return {
      success: true,
      message: `Order updated to ${order.status}.`,
      data: order,
    };
  } catch (error) {
    return handleActionError(error);
  }
}
