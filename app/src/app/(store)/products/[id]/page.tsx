import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getSessionActor } from "@/lib/auth-guards";
import {
  getProductByIdOrSlug,
  getRelatedProducts,
} from "@/lib/services/product.service";
import { getProductReviews } from "@/lib/services/review.service";
import { ProductDetailClient } from "@/components/store/ProductDetailClient";
import { ReviewSection } from "@/components/store/ReviewSection";
import { ProductGrid } from "@/components/store/ProductGrid";
import { slugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface ProductDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function ProductDetailPage({
  params,
}: ProductDetailPageProps) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);

  if (!product) {
    notFound();
  }

  const actor = await getSessionActor();

  const [reviewData, relatedProducts] = await Promise.all([
    getProductReviews(product._id, actor?.id),
    getRelatedProducts(product, 4),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1.5 text-xs text-stone-500">
        <Link href="/" className="hover:text-stone-900">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/products" className="hover:text-stone-900">
          Products
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${slugify(product.category)}`}
          className="hover:text-stone-900"
        >
          {product.category}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate font-semibold text-stone-900">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />

      <ReviewSection
        productId={product._id}
        reviews={reviewData.reviews}
        canReview={reviewData.canReview}
        hasPurchased={reviewData.hasPurchased}
        userReview={reviewData.userReview}
        currentUserId={actor?.id}
        averageRating={product.rating}
        reviewCount={product.reviewCount}
      />

      {relatedProducts.length > 0 && (
        <section className="mt-16 border-t border-stone-200 pt-12">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            You May Also Like
          </span>
          <h2 className="mt-2 font-serif text-3xl text-stone-900">
            Related in {product.category}
          </h2>
          <div className="mt-8">
            <ProductGrid products={relatedProducts} />
          </div>
        </section>
      )}
    </div>
  );
}
