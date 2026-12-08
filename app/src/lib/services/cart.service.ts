import "server-only";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Cart } from "@/models/Cart";
import { Product, type IProduct } from "@/models/Product";
import type { CartSyncItemInput } from "@/lib/validations/cart.schema";
import type { CartItemDTO } from "@/types";

export function formatVariantLabel(variant: { name: string; value: string }): string {
  return `${variant.name}: ${variant.value}`;
}

export function resolveAvailableStock(
  product: Pick<IProduct, "stock" | "variants">,
  variantLabel?: string
): number {
  if (!product.variants || product.variants.length === 0) {
    return Math.max(0, Number(product.stock ?? 0));
  }

  if (variantLabel && variantLabel.trim()) {
    const normalized = variantLabel.trim().toLowerCase();
    const match = product.variants.find(
      (v) =>
        formatVariantLabel(v).toLowerCase() === normalized ||
        v.value.toLowerCase() === normalized
    );
    if (match) {
      return Math.max(0, Math.min(Number(match.stock ?? 0), Number(product.stock ?? 0)));
    }
  }

  return Math.max(0, Number(product.stock ?? 0));
}

function makeCartKey(productId: string, variant?: string): string {
  return `${productId}::${(variant || "").trim().toLowerCase()}`;
}

async function hydrateAndSanitizeCartItems(
  rawItems: Array<{ productId: string; variant?: string; quantity: number }>
): Promise<{
  hydrated: CartItemDTO[];
  persisted: Array<{ productId: mongoose.Types.ObjectId; variant: string; quantity: number }>;
  changed: boolean;
}> {
  if (rawItems.length === 0) {
    return { hydrated: [], persisted: [], changed: false };
  }

  const validIds = Array.from(
    new Set(
      rawItems
        .map((item) => item.productId)
        .filter((id) => mongoose.Types.ObjectId.isValid(id))
    )
  );

  if (validIds.length === 0) {
    return { hydrated: [], persisted: [], changed: true };
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
    isDeleted: { $ne: true },
  }).lean();

  const productMap = new Map(products.map((p) => [p._id.toString(), p]));
  const combined = new Map<
    string,
    { product: (typeof products)[number]; variant: string; quantity: number }
  >();

  let changed = false;

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product) {
      changed = true;
      continue;
    }

    const variant = (item.variant || "").trim();
    const availableStock = resolveAvailableStock(product, variant);
    if (availableStock <= 0) {
      changed = true;
      continue;
    }

    const key = makeCartKey(item.productId, variant);
    const existing = combined.get(key);
    const nextQty = (existing?.quantity ?? 0) + Math.max(1, Math.floor(item.quantity));
    const clampedQty = Math.min(nextQty, availableStock, 99);

    if (clampedQty !== item.quantity || existing) {
      changed = true;
    }

    combined.set(key, {
      product,
      variant,
      quantity: clampedQty,
    });
  }

  const hydrated: CartItemDTO[] = [];
  const persisted: Array<{
    productId: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }> = [];

  for (const entry of combined.values()) {
    const stock = resolveAvailableStock(entry.product, entry.variant);
    hydrated.push({
      productId: entry.product._id.toString(),
      name: entry.product.name,
      slug: entry.product.slug,
      price: Number(entry.product.price),
      image: entry.product.images?.[0] || "",
      variant: entry.variant,
      quantity: entry.quantity,
      stock,
      brand: entry.product.brand,
    });
    persisted.push({
      productId: entry.product._id,
      variant: entry.variant,
      quantity: entry.quantity,
    });
  }

  return { hydrated, persisted, changed };
}

export async function getCartForUser(userId: string): Promise<CartItemDTO[]> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(userId)) {
    return [];
  }

  const cart = await Cart.findOne({ userId }).lean();
  if (!cart || !cart.items.length) {
    return [];
  }

  const rawItems = cart.items.map((item) => ({
    productId: item.productId.toString(),
    variant: item.variant || "",
    quantity: item.quantity,
  }));

  const { hydrated, persisted, changed } = await hydrateAndSanitizeCartItems(rawItems);
  if (changed) {
    await Cart.updateOne({ _id: cart._id }, { $set: { items: persisted } });
  }

  return hydrated;
}

export async function syncCartForUser(
  userId: string,
  incomingItems: CartSyncItemInput[],
  mode: "merge" | "replace" = "replace"
): Promise<CartItemDTO[]> {
  await connectDB();

  let combinedRaw: Array<{ productId: string; variant?: string; quantity: number }> = [];

  if (mode === "merge") {
    const existingCart = await Cart.findOne({ userId }).lean();
    if (existingCart?.items?.length) {
      combinedRaw = existingCart.items.map((item) => ({
        productId: item.productId.toString(),
        variant: item.variant || "",
        quantity: item.quantity,
      }));
    }
  }

  combinedRaw = [
    ...combinedRaw,
    ...incomingItems.map((item) => ({
      productId: item.productId,
      variant: item.variant || "",
      quantity: item.quantity,
    })),
  ];

  const { hydrated, persisted } = await hydrateAndSanitizeCartItems(combinedRaw);

  await Cart.findOneAndUpdate(
    { userId },
    { $set: { items: persisted } },
    { upsert: true, returnDocument: "after" }
  );

  return hydrated;
}

export async function clearCartForUser(userId: string): Promise<void> {
  await connectDB();
  await Cart.findOneAndUpdate({ userId }, { $set: { items: [] } });
}
