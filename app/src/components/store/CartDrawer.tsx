"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/useCartActions";
import {
  calculateShippingFee,
  formatPrice,
  SHIPPING_FREE_THRESHOLD,
} from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";

export function CartDrawer() {
  const isOpen = useCartStore((s) => s.isDrawerOpen);
  const closeDrawer = useCartStore((s) => s.closeDrawer);
  const items = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const isSyncing = useCartStore((s) => s.isSyncing);

  const { increaseQty, decreaseQty, removeItem } = useCartActions();

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = calculateShippingFee(subtotal);
  const remainingForFreeShipping = Math.max(0, SHIPPING_FREE_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / SHIPPING_FREE_THRESHOLD) * 100));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-xs transition-opacity"
        onClick={closeDrawer}
      />

      <aside
        aria-label="Shopping bag"
        className="relative z-10 flex h-full w-full max-w-md flex-col bg-[#FAF9F6] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-stone-800" />
            <h2 className="font-serif text-xl text-stone-900">Your Bag</h2>
            {hasHydrated && (
              <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                {items.reduce((sum, i) => sum + i.quantity, 0)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close bag"
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free shipping progress */}
        {items.length > 0 && (
          <div className="border-b border-stone-200 bg-stone-50 px-6 py-3">
            <p className="text-xs font-medium text-stone-700">
              {remainingForFreeShipping === 0
                ? "You unlocked complimentary shipping!"
                : `Add ${formatPrice(remainingForFreeShipping)} more for free shipping`}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
              <div
                className="h-full rounded-full bg-amber-700 transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {!hasHydrated ? (
            <div className="space-y-4">
              {[1, 2].map((k) => (
                <div key={k} className="h-24 animate-pulse rounded-2xl bg-stone-200" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-stone-100 text-stone-500">
                <ShoppingBag className="h-7 w-7 stroke-[1.5]" />
              </div>
              <p className="font-serif text-2xl text-stone-900">Your bag is empty</p>
              <p className="mt-2 max-w-xs text-sm text-stone-500">
                Explore our curated collection of design-led tech, apparel, and home goods.
              </p>
              <Link
                href="/products"
                onClick={closeDrawer}
                className="mt-6 rounded-full bg-stone-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
              >
                Explore Products
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.variant || "default"}`}
                  className="flex gap-4 rounded-2xl border border-stone-200/80 bg-white p-3.5"
                >
                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    onClick={closeDrawer}
                    className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-stone-100"
                  >
                    <SafeImage src={item.image} alt={item.name} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.slug || item.productId}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-sm font-semibold text-stone-900 hover:underline"
                        >
                          {item.name}
                        </Link>
                        {item.variant && (
                          <p className="mt-0.5 text-xs text-stone-500">{item.variant}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.variant)}
                        aria-label={`Remove ${item.name}`}
                        className="rounded p-1 text-stone-400 hover:bg-stone-100 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-stone-200 bg-stone-50">
                        <button
                          type="button"
                          onClick={() => decreaseQty(item.productId, item.variant)}
                          aria-label="Decrease quantity"
                          className="p-1.5 text-stone-600 hover:text-stone-900"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-7 text-center text-xs font-semibold text-stone-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= item.stock}
                          onClick={() => increaseQty(item.productId, item.variant)}
                          aria-label="Increase quantity"
                          className="p-1.5 text-stone-600 hover:text-stone-900 disabled:opacity-30"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-stone-900">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-stone-200 bg-white px-6 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span className="font-medium text-stone-900">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping (COD)</span>
                <span className="font-medium text-stone-900">
                  {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between border-t border-stone-100 pt-2 text-base font-semibold text-stone-900">
                <span>Estimated Total</span>
                <span>{formatPrice(subtotal + shippingFee)}</span>
              </div>
            </div>

            {isSyncing && (
              <p className="mt-2 text-xs text-stone-400">Syncing bag with your account...</p>
            )}

            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link
                href="/cart"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center rounded-full border border-stone-300 px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50"
              >
                View Bag
              </Link>
              <Link
                href="/checkout"
                onClick={closeDrawer}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
              >
                Checkout
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
