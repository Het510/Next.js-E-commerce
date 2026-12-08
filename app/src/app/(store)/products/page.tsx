import { Suspense } from "react";
import { PackageSearch } from "lucide-react";
import { getProducts } from "@/lib/services/product.service";
import { ProductGrid } from "@/components/store/ProductGrid";
import { ProductFilters } from "@/components/store/ProductFilters";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export const dynamic = "force-dynamic";

interface ProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    subcategory?: string;
    brand?: string;
    minPrice?: string;
    maxPrice?: string;
    sort?: string;
    page?: string;
  }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const sp = await searchParams;
  const q = sp.q || "";
  const category = sp.category || "";
  const subcategory = sp.subcategory || "";
  const brand = sp.brand || "";
  const minPrice = sp.minPrice || "";
  const maxPrice = sp.maxPrice || "";
  const sort = sp.sort || "newest";
  const page = Number(sp.page || 1);

  let catalog: Awaited<ReturnType<typeof getProducts>> | null = null;
  let errorMsg: string | null = null;

  try {
    catalog = await getProducts({
      q: q || undefined,
      category: category || undefined,
      subcategory: subcategory || undefined,
      brand: brand || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      sort,
      page,
      limit: 12,
    });
  } catch (error) {
    console.error("ProductsPage error:", error);
    errorMsg =
      "Unable to load products right now. Verify MONGODB_URI is configured and try again.";
  }

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (subcategory) params.set("subcategory", subcategory);
    if (brand) params.set("brand", brand);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (sort && sort !== "newest") params.set("sort", sort);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/products?${qs}` : "/products";
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Complete Collection
        </span>
        <div className="mt-2 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <h1 className="font-serif text-4xl text-stone-900">Shop All Products</h1>
          {catalog && (
            <p className="text-sm text-stone-500">
              Showing {catalog.items.length} of {catalog.total} results
            </p>
          )}
        </div>
      </div>

      {catalog && (
        <Suspense fallback={<div className="h-36 animate-pulse rounded-2xl bg-stone-200" />}>
          <ProductFilters
            key={`${q}|${minPrice}|${maxPrice}`}
            categories={catalog.facets.categories}
            subcategories={catalog.facets.subcategories}
            brands={catalog.facets.brands}
            current={{
              q,
              category,
              subcategory,
              brand,
              minPrice,
              maxPrice,
              sort,
            }}
          />
        </Suspense>
      )}

      <div className="mt-8">
        {errorMsg ? (
          <EmptyState
            icon={<PackageSearch className="h-7 w-7" />}
            title="Catalog unavailable"
            description={errorMsg}
            actionLabel="Retry"
            actionHref="/products"
          />
        ) : !catalog || catalog.items.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-7 w-7" />}
            title="No matching products found"
            description="Try adjusting your search keywords, price range, or active filters to discover more items."
            actionLabel="Reset Filters"
            actionHref="/products"
          />
        ) : (
          <Suspense fallback={<ProductGridSkeleton count={12} />}>
            <ProductGrid products={catalog.items} />
            <Pagination
              currentPage={catalog.page}
              totalPages={catalog.totalPages}
              buildHref={buildPageHref}
            />
          </Suspense>
        )}
      </div>
    </div>
  );
}
