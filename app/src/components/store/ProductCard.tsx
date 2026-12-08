"use client";

import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/hooks/useCartActions";
import { useToast } from "@/components/providers/ToastProvider";
import { formatPrice } from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

interface ProductCardProps {
  product: ProductDTO;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartActions();
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { toast } = useToast();

  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const wishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product._id)
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const isOutOfStock = product.stock <= 0;
  const defaultVariant =
    product.variants.find((v) => v.stock > 0) || product.variants[0];
  const variantLabel = defaultVariant
    ? `${defaultVariant.name}: ${defaultVariant.value}`
    : "";
  const effectiveStock = defaultVariant
    ? Math.min(defaultVariant.stock, product.stock)
    : product.stock;

  const discountPct =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(
          ((product.compareAtPrice - product.price) / product.compareAtPrice) * 100
        )
      : 0;

  const handleQuickAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock || effectiveStock <= 0) return;

    await addItem(
      {
        productId: product._id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.images[0] || "",
        variant: variantLabel,
        stock: effectiveStock,
        brand: product.brand,
      },
      1
    );
    toast(`${product.name} added to bag`, "success");
    openDrawer();
  };

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWishlist({
      productId: product._id,
      name: product.name,
      slug: product.slug,
      price: product.price,
      compareAtPrice: product.compareAtPrice,
      image: product.images[0] || "",
      brand: product.brand,
      category: product.category,
      stock: product.stock,
      rating: product.rating,
    });
    toast(
      added ? "Saved to your wishlist" : "Removed from wishlist",
      added ? "success" : "info"
    );
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        className="relative aspect-[4/5] w-full overflow-hidden bg-stone-100"
      >
        <SafeImage
          src={product.images[0]}
          alt={product.name}
          className="transition-transform duration-500 group-hover:scale-105"
        />

        {/* Badges */}
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {discountPct > 0 && !isOutOfStock && (
            <span className="rounded-full bg-amber-700 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow-xs">
              -{discountPct}%
            </span>
          )}
          {isOutOfStock ? (
            <span className="rounded-full bg-stone-900/90 px-2.5 py-0.5 text-[11px] font-medium text-white">
              Out of Stock
            </span>
          ) : product.stock <= 5 ? (
            <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
              Only {product.stock} left
            </span>
          ) : null}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          className={cn(
            "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur-xs transition hover:scale-105",
            wishlistHydrated && wishlisted
              ? "text-rose-600"
              : "text-stone-600 hover:text-stone-900"
          )}
        >
          <Heart
            className={cn(
              "h-4 w-4",
              wishlistHydrated && wishlisted && "fill-rose-600"
            )}
          />
        </button>

        {/* Quick Add */}
        <div className="absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition-all duration-200 group-hover:translate-y-0 group-hover:opacity-100">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-stone-900/95 px-4 py-2.5 text-xs font-medium text-white shadow-lg backdrop-blur-xs transition hover:bg-stone-900 disabled:cursor-not-allowed disabled:bg-stone-400"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {isOutOfStock ? "Out of Stock" : "Quick Add to Bag"}
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
              {product.brand}
            </span>
            <div className="flex items-center gap-1 text-xs text-stone-600">
              <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
              <span className="font-medium">{product.rating.toFixed(1)}</span>
            </div>
          </div>

          <Link href={`/products/${product.slug}`}>
            <h3 className="mt-1.5 line-clamp-2 text-sm font-semibold leading-snug text-stone-900 group-hover:text-amber-800">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-base font-bold text-stone-900">
            {formatPrice(product.price)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-stone-400 line-through">
              {formatPrice(product.compareAtPrice)}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
