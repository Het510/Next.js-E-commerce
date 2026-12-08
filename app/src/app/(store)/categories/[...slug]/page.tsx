import Link from "next/link";
import { ChevronRight, PackageSearch } from "lucide-react";
import { getHomeStorefrontData, getProducts } from "@/lib/services/product.service";
import { ProductGrid } from "@/components/store/ProductGrid";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { slugify, unslugify } from "@/lib/utils";

export const dynamic = "force-dynamic";

interface CategorySlugPageProps {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ page?: string; sort?: string }>;
}

export default async function CategorySlugPage({
  params,
  searchParams,
}: CategorySlugPageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const categorySlug = slug[0] || "";
  const subcategorySlug = slug[1] || "";
  const page = Number(sp.page || 1);
  const sort = sp.sort || "newest";

  const [catalog, homeData] = await Promise.all([
    getProducts({
      category: categorySlug,
      subcategory: subcategorySlug || undefined,
      sort,
      page,
      limit: 12,
    }),
    getHomeStorefrontData(),
  ]);

  const matchedCategory = homeData.categories.find(
    (c) => c.slug === categorySlug.toLowerCase()
  );
  const categoryTitle = matchedCategory?.name || unslugify(categorySlug);
  const matchedSub = matchedCategory?.subcategories.find(
    (s) => s.slug === subcategorySlug.toLowerCase()
  );
  const subcategoryTitle = subcategorySlug
    ? matchedSub?.name || unslugify(subcategorySlug)
    : "";

  const basePath = subcategorySlug
    ? `/categories/${categorySlug}/${subcategorySlug}`
    : `/categories/${categorySlug}`;

  const buildPageHref = (targetPage: number) => {
    const paramsObj = new URLSearchParams();
    if (sort && sort !== "newest") paramsObj.set("sort", sort);
    if (targetPage > 1) paramsObj.set("page", String(targetPage));
    const qs = paramsObj.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumbs */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-stone-500">
        <Link href="/" className="hover:text-stone-900">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/categories" className="hover:text-stone-900">
          Categories
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/categories/${categorySlug}`}
          className={!subcategorySlug ? "font-semibold text-stone-900" : "hover:text-stone-900"}
        >
          {categoryTitle}
        </Link>
        {subcategoryTitle && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-stone-900">{subcategoryTitle}</span>
          </>
        )}
      </nav>

      <div className="flex flex-col justify-between gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            {subcategoryTitle ? categoryTitle : "Department"}
          </span>
          <h1 className="mt-1 font-serif text-4xl text-stone-900 sm:text-5xl">
            {subcategoryTitle || categoryTitle}
          </h1>
          <p className="mt-2 text-sm text-stone-500">
            {catalog.total} product{catalog.total === 1 ? "" : "s"} available
          </p>
        </div>

        {/* Sort Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { value: "newest", label: "Newest" },
            { value: "price-asc", label: "Price: Low-High" },
            { value: "price-desc", label: "Price: High-Low" },
            { value: "rating", label: "Top Rated" },
          ].map((opt) => (
            <Link
              key={opt.value}
              href={`${basePath}?sort=${opt.value}`}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                sort === opt.value
                  ? "bg-stone-900 text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {opt.label}
            </Link>
          ))}
        </div>
      </div>

      {/* Subcategory navigation */}
      {matchedCategory && matchedCategory.subcategories.length > 0 && (
        <div className="mt-5 flex flex-wrap gap-2">
          <Link
            href={`/categories/${matchedCategory.slug}`}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
              !subcategorySlug
                ? "bg-amber-700 text-white"
                : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
            }`}
          >
            All {matchedCategory.name}
          </Link>
          {matchedCategory.subcategories.map((sub) => (
            <Link
              key={sub.slug}
              href={`/categories/${matchedCategory.slug}/${slugify(sub.name)}`}
              className={`rounded-full px-4 py-1.5 text-xs font-medium transition ${
                subcategorySlug.toLowerCase() === sub.slug
                  ? "bg-amber-700 text-white"
                  : "border border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
              }`}
            >
              {sub.name} ({sub.count})
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8">
        {catalog.items.length === 0 ? (
          <EmptyState
            icon={<PackageSearch className="h-7 w-7" />}
            title="No products in this category"
            description="There are currently no active products matching this category or subcategory."
            actionLabel="Browse Full Catalog"
            actionHref="/products"
          />
        ) : (
          <>
            <ProductGrid products={catalog.items} />
            <Pagination
              currentPage={catalog.page}
              totalPages={catalog.totalPages}
              buildHref={buildPageHref}
            />
          </>
        )}
      </div>
    </div>
  );
}
