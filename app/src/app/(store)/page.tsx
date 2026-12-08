import Link from "next/link";
import { ArrowRight, Sparkles, ShieldCheck, Truck, Layers } from "lucide-react";
import { getHomeStorefrontData } from "@/lib/services/product.service";
import { ProductGrid } from "@/components/store/ProductGrid";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";

export const revalidate = 60;

export default async function HomePage() {
  let featured: Awaited<ReturnType<typeof getHomeStorefrontData>>["featured"] = [];
  let newArrivals: Awaited<ReturnType<typeof getHomeStorefrontData>>["newArrivals"] = [];
  let categories: Awaited<ReturnType<typeof getHomeStorefrontData>>["categories"] = [];
  let dbNotice = false;

  if (process.env.MONGODB_URI) {
    try {
      const data = await getHomeStorefrontData();
      featured = data.featured;
      newArrivals = data.newArrivals;
      categories = data.categories;
    } catch (error) {
      console.error("HomePage database query error:", error);
      dbNotice = true;
    }
  } else {
    dbNotice = true;
  }

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-stone-200 bg-stone-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(180,83,9,0.28),transparent_55%)]" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              <Sparkles className="h-3.5 w-3.5" />
              Season Curated Edit
            </span>
            <h1 className="mt-6 font-serif text-4xl leading-[1.08] tracking-tight text-white sm:text-6xl">
              Objects of quiet utility &amp; enduring craft.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-stone-300 sm:text-lg">
              Thoughtfully selected acoustics, Italian-milled outerwear, specialty
              brewing instruments, and alpine gear — delivered to your door with
              effortless Cash on Delivery.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-stone-950 transition hover:bg-stone-200"
              >
                Shop the Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center gap-2 rounded-full border border-stone-700 px-7 py-3.5 text-sm font-medium text-stone-200 transition hover:border-stone-500 hover:bg-stone-900"
              >
                Explore Categories
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-6 border-t border-stone-800 pt-7 text-xs text-stone-400">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-amber-500" />
                <span>Cash on Delivery Only</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-amber-500" />
                <span>Verified Buyer Reviews</span>
              </div>
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-amber-500" />
                <span>7-Day Easy Returns</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="overflow-hidden rounded-2xl border border-stone-800 bg-stone-900 aspect-[3/4]">
                  <SafeImage
                    src="https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?auto=format&fit=crop&w=700&q=80"
                    alt="Studio Wireless Headphones"
                  />
                </div>
                <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
                    New Season
                  </p>
                  <p className="mt-1 font-serif text-xl text-white">
                    Precision Acoustics
                  </p>
                </div>
              </div>
              <div className="mt-8 space-y-4">
                <div className="rounded-2xl border border-stone-800 bg-stone-900/90 p-4">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
                    Bestsellers
                  </p>
                  <p className="mt-1 font-serif text-xl text-white">
                    Architectural Home
                  </p>
                </div>
                <div className="overflow-hidden rounded-2xl border border-stone-800 bg-stone-900 aspect-[3/4]">
                  <SafeImage
                    src="https://images.unsplash.com/photo-1517668808822-9ebb02f2a0e6?auto=format&fit=crop&w=700&q=80"
                    alt="Pour-Over Kettle"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {dbNotice && (
        <div className="mx-auto mt-8 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-900">
            <strong>Database Notice:</strong> Connect{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs">
              MONGODB_URI
            </code>{" "}
            and run{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs">
              npm run seed
            </code>{" "}
            to populate live products from{" "}
            <code className="rounded bg-amber-100 px-1.5 py-0.5 text-xs">
              product.json
            </code>
            .
          </div>
        </div>
      )}

      {/* Categories Grid */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              Browse by Department
            </span>
            <h2 className="mt-2 font-serif text-3xl text-stone-900 sm:text-4xl">
              Shop by Category
            </h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-amber-700"
          >
            View all categories <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.slug}
                href={`/categories/${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl border border-stone-200 bg-stone-900 aspect-[4/5]"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.name}
                  className="opacity-85 transition-transform duration-500 group-hover:scale-105 group-hover:opacity-75"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-400">
                    {cat.count} Products
                  </p>
                  <h3 className="mt-1 font-serif text-2xl">{cat.name}</h3>
                  <p className="mt-1 text-xs text-stone-300">
                    {cat.subcategories.map((s) => s.name).join(" · ")}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-8">
            <EmptyState
              title="No categories loaded yet"
              description="Seed the MongoDB database to display live product departments and subcategories."
              actionLabel="Browse Shop"
              actionHref="/products"
            />
          </div>
        )}
      </section>

      {/* Featured Products */}
      <section className="border-y border-stone-200/80 bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
                Editor&apos;s Selection
              </span>
              <h2 className="mt-2 font-serif text-3xl text-stone-900 sm:text-4xl">
                Featured Essentials
              </h2>
            </div>
            <Link
              href="/products?sort=rating"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-amber-700"
            >
              View top rated <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8">
            {featured.length > 0 ? (
              <ProductGrid products={featured} />
            ) : (
              <EmptyState
                title="Featured products will appear here"
                description="Once your database is seeded, highlighted products from the catalog are automatically showcased here."
                actionLabel="View All Products"
                actionHref="/products"
              />
            )}
          </div>
        </div>
      </section>

      {/* Promotional Split Banner */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl border border-stone-200 bg-stone-900 text-white lg:grid lg:grid-cols-2">
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
              Architectural Living
            </span>
            <h2 className="mt-3 font-serif text-3xl leading-tight sm:text-4xl">
              Elevate your daily workspace &amp; morning coffee ritual.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-300">
              From CNC-machined mechanical keyboards to temperature-precise pour-over
              kettles, every piece is vetted for longevity and tactile satisfaction.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/categories/home-and-living"
                className="inline-flex items-center gap-2 rounded-full bg-amber-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-700"
              >
                Explore Home &amp; Living
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories/electronics"
                className="inline-flex items-center rounded-full border border-stone-700 px-6 py-3 text-sm font-medium text-stone-200 transition hover:bg-stone-800"
              >
                Shop Electronics
              </Link>
            </div>
          </div>
          <div className="relative min-h-[300px] bg-stone-800">
            <SafeImage
              src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1000&q=80"
              alt="Specialty coffee ritual"
            />
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
              Just Landed
            </span>
            <h2 className="mt-2 font-serif text-3xl text-stone-900 sm:text-4xl">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/products?sort=newest"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-900 hover:text-amber-700"
          >
            Shop all arrivals <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {newArrivals.length > 0 ? (
            <ProductGrid products={newArrivals} />
          ) : (
            <EmptyState
              title="No new arrivals found"
              description="Run the seed script or add products from the Admin Dashboard."
              actionLabel="Go to Catalog"
              actionHref="/products"
            />
          )}
        </div>
      </section>
    </div>
  );
}
