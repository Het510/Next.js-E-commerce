"use client";

import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/useCartActions";
import { calculateShippingFee, formatPrice } from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";

export function CartPageClient() {
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const { increaseQty, decreaseQty, removeItem, clearCart } = useCartActions();

  if (!hasHydrated) {
    return <div className="h-64 animate-pulse rounded-3xl bg-stone-200" />;
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-7 w-7" />}
        title="Your shopping bag is empty"
        description="Add curated essentials from our catalog to proceed to Cash on Delivery checkout."
        actionLabel="Shop Now"
        actionHref="/products"
      />
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        <div className="flex items-center justify-between pb-2">
          <p className="text-sm text-stone-600">
            {items.reduce((sum, i) => sum + i.quantity, 0)} item(s) in bag
          </p>
          <button
            type="button"
            onClick={() => clearCart(true)}
            className="text-xs font-medium text-stone-500 hover:text-rose-600"
          >
            Clear Bag
          </button>
        </div>

        {items.map((item) => (
          <div
            key={`${item.productId}-${item.variant || "default"}`}
            className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center"
          >
            <Link
              href={`/products/${item.slug || item.productId}`}
              className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100"
            >
              <SafeImage src={item.image} alt={item.name} />
            </Link>

            <div className="min-w-0 flex-1">
              <Link
                href={`/products/${item.slug || item.productId}`}
                className="text-base font-semibold text-stone-900 hover:text-amber-800"
              >
                {item.name}
              </Link>
              {item.variant && (
                <p className="mt-0.5 text-xs text-stone-500">{item.variant}</p>
              )}
              <p className="mt-1 text-sm font-medium text-stone-700">
                {formatPrice(item.price)} each
              </p>
            </div>

            <div className="flex items-center justify-between gap-4 sm:justify-end">
              <div className="inline-flex items-center rounded-full border border-stone-200 bg-stone-50">
                <button
                  type="button"
                  onClick={() => decreaseQty(item.productId, item.variant)}
                  aria-label="Decrease quantity"
                  className="p-2 text-stone-600 hover:text-stone-900"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-8 text-center text-sm font-semibold">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  disabled={item.quantity >= item.stock}
                  onClick={() => increaseQty(item.productId, item.variant)}
                  aria-label="Increase quantity"
                  className="p-2 text-stone-600 hover:text-stone-900 disabled:opacity-30"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="w-24 text-right font-semibold text-stone-900">
                {formatPrice(item.price * item.quantity)}
              </div>

              <button
                type="button"
                onClick={() => removeItem(item.productId, item.variant)}
                aria-label={`Remove ${item.name}`}
                className="rounded-lg p-2 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs">
          <h2 className="font-serif text-2xl text-stone-900">Order Summary</h2>
          <div className="mt-5 space-y-3 border-b border-stone-100 pb-5 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-medium text-stone-900">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping</span>
              <span className="font-medium text-stone-900">
                {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Payment Method</span>
              <span className="font-medium text-stone-900">Cash on Delivery</span>
            </div>
          </div>
          <div className="mt-4 flex justify-between text-lg font-bold text-stone-900">
            <span>Total</span>
            <span>{formatPrice(total)}</span>
          </div>

          <Link
            href="/checkout"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-stone-800"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </aside>
    </div>
  );
}
