"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartStore } from "@/lib/stores/cart.store";
import { useCartActions } from "@/hooks/useCartActions";
import { useToast } from "@/components/providers/ToastProvider";
import { formatPrice } from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";

export function WishlistClient() {
  const items = useWishlistStore((s) => s.items);
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const removeItem = useWishlistStore((s) => s.removeItem);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);

  const { addItem } = useCartActions();
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { toast } = useToast();

  if (!hasHydrated) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((k) => (
          <div key={k} className="h-80 animate-pulse rounded-2xl bg-stone-200" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <EmptyState
        icon={<Heart className="h-7 w-7" />}
        title="Your wishlist is empty"
        description="Tap the heart icon on any product while browsing to save your favorite items here."
        actionLabel="Explore Catalog"
        actionHref="/products"
      />
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-stone-600">
          {items.length} saved item{items.length === 1 ? "" : "s"}
        </p>
        <button
          type="button"
          onClick={() => {
            clearWishlist();
            toast("Wishlist cleared", "info");
          }}
          className="text-xs font-medium text-stone-500 hover:text-rose-600"
        >
          Clear Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <article
            key={item.productId}
            className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white"
          >
            <Link
              href={`/products/${item.slug || item.productId}`}
              className="relative aspect-[4/5] bg-stone-100"
            >
              <SafeImage src={item.image} alt={item.name} />
            </Link>
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                  {item.brand}
                </p>
                <Link href={`/products/${item.slug || item.productId}`}>
                  <h2 className="mt-1 line-clamp-2 text-sm font-semibold text-stone-900 hover:text-amber-800">
                    {item.name}
                  </h2>
                </Link>
                <p className="mt-2 text-base font-bold text-stone-900">
                  {formatPrice(item.price)}
                </p>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <button
                  type="button"
                  disabled={item.stock <= 0}
                  onClick={async () => {
                    await addItem(
                      {
                        productId: item.productId,
                        name: item.name,
                        slug: item.slug,
                        price: item.price,
                        image: item.image,
                        stock: item.stock,
                        brand: item.brand,
                      },
                      1
                    );
                    toast(`${item.name} moved to bag`, "success");
                    openDrawer();
                  }}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-800 disabled:bg-stone-300"
                >
                  <ShoppingBag className="h-3.5 w-3.5" />
                  {item.stock <= 0 ? "Out of Stock" : "Add to Bag"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    removeItem(item.productId);
                    toast("Removed from wishlist", "info");
                  }}
                  aria-label={`Remove ${item.name} from wishlist`}
                  className="rounded-full border border-stone-200 p-2 text-stone-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
