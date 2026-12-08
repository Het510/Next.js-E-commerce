import Link from "next/link";
import { Package, Plus, Search } from "lucide-react";
import { getProducts } from "@/lib/services/product.service";
import { formatPrice } from "@/lib/format";
import { AdminProductActions } from "@/components/admin/AdminProductActions";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Products",
};

interface AdminProductsPageProps {
  searchParams: Promise<{
    q?: string;
    category?: string;
    page?: string;
  }>;
}

export default async function AdminProductsPage({
  searchParams,
}: AdminProductsPageProps) {
  const sp = await searchParams;
  const q = sp.q || "";
  const category = sp.category || "";
  const page = Number(sp.page || 1);

  const catalog = await getProducts({
    q: q || undefined,
    category: category || undefined,
    includeInactive: true,
    page,
    limit: 12,
  });

  const buildPageHref = (targetPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (targetPage > 1) params.set("page", String(targetPage));
    const qs = params.toString();
    return qs ? `/admin/products?${qs}` : "/admin/products";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-slate-900">Product Catalog</h1>
          <p className="mt-1 text-sm text-slate-500">
            {catalog.total} active &amp; archived products in inventory.
          </p>
        </div>

        <Link
          href="/admin/products/new"
          className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {/* Filters */}
      <form
        method="GET"
        action="/admin/products"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
      >
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            key={q}
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Search by product name or brand..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
          />
        </div>

        <select
          key={category}
          name="category"
          defaultValue={category}
          className="rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
        >
          <option value="">All Categories</option>
          {catalog.facets.categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Filter
        </button>

        {(q || category) && (
          <Link
            href="/admin/products"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Reset
          </Link>
        )}
      </form>

      {catalog.items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title="No products found"
          description="Try clearing your search or create a new product listing."
          actionLabel="Add Product"
          actionHref="/admin/products/new"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Product</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Price</th>
                  <th className="px-5 py-3.5">Stock</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {catalog.items.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                          <SafeImage src={product.images[0]} alt={product.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-semibold text-slate-900">
                            {product.name}
                          </p>
                          <p className="text-xs text-slate-500">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600">
                      <p className="font-medium text-slate-800">{product.category}</p>
                      <p className="text-slate-400">{product.subcategory}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {formatPrice(product.price)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.stock === 0
                            ? "bg-rose-100 text-rose-700"
                            : product.stock <= 5
                              ? "bg-amber-100 text-amber-800"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          product.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <AdminProductActions
                        productId={product._id}
                        productName={product.name}
                        isActive={product.isActive}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 pb-6">
            <Pagination
              currentPage={catalog.page}
              totalPages={catalog.totalPages}
              buildHref={buildPageHref}
            />
          </div>
        </div>
      )}
    </div>
  );
}
