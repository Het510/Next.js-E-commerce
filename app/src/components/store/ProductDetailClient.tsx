"use client";

import { useState } from "react";
import {
  Check,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { useCartActions } from "@/hooks/useCartActions";
import { useToast } from "@/components/providers/ToastProvider";
import { formatPrice } from "@/lib/format";
import { SafeImage } from "@/components/ui/SafeImage";
import { cn } from "@/lib/utils";
import type { ProductDTO } from "@/types";

interface ProductDetailClientProps {
  product: ProductDTO;
}

export function ProductDetailClient({ product }: ProductDetailClientProps) {
  const { addItem } = useCartActions();
  const openDrawer = useCartStore((s) => s.openDrawer);
  const { toast } = useToast();

  const wishlistHydrated = useWishlistStore((s) => s.hasHydrated);
  const wishlisted = useWishlistStore((s) =>
    s.items.some((i) => i.productId === product._id)
  );
  const toggleWishlist = useWishlistStore((s) => s.toggleItem);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const initialVariant =
    product.variants.find((v) => v.stock > 0) || product.variants[0] || null;
  const [selectedVariant, setSelectedVariant] = useState<string>(
    initialVariant ? `${initialVariant.name}: ${initialVariant.value}` : ""
  );
  const [quantity, setQuantity] = useState(1);

  const matchedVariantObj = product.variants.find(
    (v) => `${v.name}: ${v.value}` === selectedVariant
  );

  const availableStock = matchedVariantObj
    ? Math.min(matchedVariantObj.stock, product.stock)
    : product.stock;

  const isOutOfStock = availableStock <= 0;

  const handleSelectVariant = (label: string, variantStock: number) => {
    setSelectedVariant(label);
    const maxAllowed = Math.min(variantStock, product.stock);
    if (maxAllowed > 0 && quantity > maxAllowed) {
      setQuantity(maxAllowed);
    } else if (quantity < 1) {
      setQuantity(1);
    }
  };

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addItem(
      {
        productId: product._id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.images[0] || "",
        variant: selectedVariant,
        stock: availableStock,
        brand: product.brand,
      },
      quantity
    );
    toast(`Added ${quantity} x ${product.name} to your bag`, "success");
    openDrawer();
  };

  const handleToggleWishlist = () => {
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
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
      {/* Gallery */}
      <div className="space-y-4 lg:col-span-7">
        <div className="aspect-[4/4] overflow-hidden rounded-3xl border border-stone-200 bg-white">
          <SafeImage
            src={product.images[activeImageIdx] || product.images[0]}
            alt={product.name}
          />
        </div>

        {product.images.length > 1 && (
          <div className="flex gap-3 overflow-x-auto pb-1">
            {product.images.map((img, idx) => (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                aria-label={`View image ${idx + 1}`}
                className={cn(
                  "h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-white transition",
                  idx === activeImageIdx
                    ? "border-stone-900 ring-2 ring-stone-900/15"
                    : "border-stone-200 opacity-70 hover:opacity-100"
                )}
              >
                <SafeImage src={img} alt={`${product.name} thumbnail ${idx + 1}`} />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="lg:col-span-5">
        <div className="rounded-3xl border border-stone-200/80 bg-white p-6 shadow-xs sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              {product.brand}
            </span>
            <div className="flex items-center gap-1.5 text-sm text-stone-700">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              <span className="font-semibold">{product.rating.toFixed(1)}</span>
              <span className="text-stone-400">
                ({product.reviewCount} review{product.reviewCount === 1 ? "" : "s"})
              </span>
            </div>
          </div>

          <h1 className="mt-3 font-serif text-3xl leading-tight text-stone-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-2xl font-bold text-stone-900">
              {formatPrice(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-base text-stone-400 line-through">
                {formatPrice(product.compareAtPrice)}
              </span>
            )}
          </div>

          {/* Stock Status */}
          <div className="mt-4">
            {isOutOfStock ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                Out of Stock
              </span>
            ) : availableStock <= 5 ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                Low Stock — Only {availableStock} left
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                In Stock ({availableStock} available)
              </span>
            )}
          </div>

          <p className="mt-6 text-sm leading-relaxed text-stone-600">
            {product.description}
          </p>

          {/* Variants */}
          {product.variants.length > 0 && (
            <div className="mt-6 border-t border-stone-100 pt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                Select {product.variants[0].name}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {product.variants.map((variant) => {
                  const label = `${variant.name}: ${variant.value}`;
                  const active = selectedVariant === label;
                  const variantUnavailable =
                    Math.min(variant.stock, product.stock) <= 0;

                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => handleSelectVariant(label, variant.stock)}
                      className={cn(
                        "rounded-full border px-4 py-2 text-xs font-medium transition",
                        active
                          ? "border-stone-900 bg-stone-900 text-white"
                          : "border-stone-300 bg-white text-stone-800 hover:border-stone-500",
                        variantUnavailable && !active && "opacity-50"
                      )}
                    >
                      {variant.value}
                      {variantUnavailable ? " (Out)" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity & Actions */}
          <div className="mt-7 space-y-3 border-t border-stone-100 pt-6">
            <div className="flex items-center gap-4">
              <span className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                Quantity
              </span>
              <div className="inline-flex items-center rounded-full border border-stone-300 bg-stone-50 px-1 py-1">
                <button
                  type="button"
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="rounded-full p-1.5 text-stone-700 hover:bg-white disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-10 text-center text-sm font-semibold text-stone-900">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock || quantity >= availableStock}
                  onClick={() =>
                    setQuantity((q) => Math.min(availableStock, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="rounded-full p-1.5 text-stone-700 hover:bg-white disabled:opacity-40"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-stone-900 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-600"
              >
                <ShoppingBag className="h-4 w-4" />
                {isOutOfStock ? "Out of Stock" : "Add to Bag"}
              </button>

              <button
                type="button"
                onClick={handleToggleWishlist}
                aria-label={wishlisted ? "Remove from wishlist" : "Save to wishlist"}
                className={cn(
                  "inline-flex items-center justify-center rounded-full border px-4 py-3.5 transition",
                  wishlistHydrated && wishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-stone-300 bg-white text-stone-700 hover:bg-stone-50"
                )}
              >
                <Heart
                  className={cn(
                    "h-5 w-5",
                    wishlistHydrated && wishlisted && "fill-rose-600"
                  )}
                />
              </button>
            </div>
          </div>

          <div className="mt-6 space-y-2.5 rounded-2xl bg-stone-50 p-4 text-xs text-stone-600">
            <div className="flex items-center gap-2.5">
              <Truck className="h-4 w-4 text-amber-700" />
              <span>Cash on Delivery available · Free shipping over $150</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 text-amber-700" />
              <span>7-day easy returns after confirmed delivery</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
