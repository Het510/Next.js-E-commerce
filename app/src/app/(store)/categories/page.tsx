import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import { getHomeStorefrontData } from "@/lib/services/product.service";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export default async function CategoriesIndexPage() {
  let categories: Awaited<ReturnType<typeof getHomeStorefrontData>>["categories"] = [];

  try {
    if (process.env.MONGODB_URI) {
      const data = await getHomeStorefrontData();
      categories = data.categories;
    }
  } catch (error) {
    console.error("CategoriesIndexPage error:", error);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10 max-w-2xl">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Store Departments
        </span>
        <h1 className="mt-2 font-serif text-4xl text-stone-900 sm:text-5xl">
          Curated Categories
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          Explore live departments directly sourced from our MongoDB catalog, or jump
          into a specific subcategory.
        </p>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<Layers className="h-7 w-7" />}
          title="No categories available yet"
          description="Connect MongoDB and seed the catalog to view departments and subcategories."
          actionLabel="Browse Products"
          actionHref="/products"
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {categories.map((cat) => (
            <div
              key={cat.slug}
              className="overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xs transition hover:shadow-md"
            >
              <div className="grid sm:grid-cols-5">
                <Link
                  href={`/categories/${cat.slug}`}
                  className="relative aspect-[4/3] bg-stone-100 sm:col-span-2 sm:aspect-auto"
                >
                  <SafeImage src={cat.image} alt={cat.name} />
                </Link>
                <div className="flex flex-col justify-between p-6 sm:col-span-3">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-widest text-amber-700">
                        {cat.count} Products
                      </span>
                    </div>
                    <Link href={`/categories/${cat.slug}`}>
                      <h2 className="mt-1 font-serif text-3xl text-stone-900 hover:text-amber-800">
                        {cat.name}
                      </h2>
                    </Link>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {cat.subcategories.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/categories/${cat.slug}/${sub.slug}`}
                          className="rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 transition hover:border-stone-900 hover:bg-stone-900 hover:text-white"
                        >
                          {sub.name} ({sub.count})
                        </Link>
                      ))}
                    </div>
                  </div>

                  <Link
                    href={`/categories/${cat.slug}`}
                    className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-amber-700"
                  >
                    Shop {cat.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
