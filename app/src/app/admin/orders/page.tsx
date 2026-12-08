import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { getAdminOrders } from "@/lib/services/order.service";
import { ORDER_STATUSES, ORDER_STATUS_META } from "@/lib/order-status";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Orders",
};

interface AdminOrdersPageProps {
  searchParams: Promise<{
    status?: string;
    search?: string;
    page?: string;
  }>;
}

export default async function AdminOrdersPage({
  searchParams,
}: AdminOrdersPageProps) {
  const sp = await searchParams;
  // Pending orders by default as required
  const status = sp.status || "PENDING";
  const search = sp.search || "";
  const page = Number(sp.page || 1);

  const orders = await getAdminOrders({
    status,
    search: search || undefined,
    page,
    limit: 12,
  });

  const buildHref = (next: { status?: string; page?: number }) => {
    const params = new URLSearchParams();
    const s = next.status ?? status;
    params.set("status", s);
    if (search) params.set("search", search);
    if (next.page && next.page > 1) params.set("page", String(next.page));
    return `/admin/orders?${params.toString()}`;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl text-slate-900">Order Management</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review pending COD orders, confirm dispatches, and manage return requests.
        </p>
      </div>

      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2">
        <Link
          href={buildHref({ status: "PENDING", page: 1 })}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            status === "PENDING"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          Pending
        </Link>
        <Link
          href={buildHref({ status: "ALL", page: 1 })}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
            status === "ALL"
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
          }`}
        >
          All Orders
        </Link>
        {ORDER_STATUSES.filter((s) => s !== "PENDING").map((st) => (
          <Link
            key={st}
            href={buildHref({ status: st, page: 1 })}
            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              status === st
                ? "bg-slate-900 text-white"
                : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            }`}
          >
            {ORDER_STATUS_META[st].label}
          </Link>
        ))}
      </div>

      {/* Search */}
      <form
        method="GET"
        action="/admin/orders"
        className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
      >
        <input type="hidden" name="status" value={status} />
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            key={search}
            type="search"
            name="search"
            defaultValue={search}
            placeholder="Search by order number (ORD-...) or customer email..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pl-9 pr-3 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-slate-900 px-5 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Search
        </button>
        {search && (
          <Link
            href={`/admin/orders?status=${status}`}
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
          >
            Clear
          </Link>
        )}
      </form>

      {/* Orders Table */}
      {orders.items.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="h-7 w-7" />}
          title="No orders match this filter"
          description="Try switching status tabs or clearing your search query."
          actionLabel="View All Orders"
          actionHref="/admin/orders?status=ALL"
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3.5">Order #</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Date</th>
                  <th className="px-5 py-3.5">Items</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Total</th>
                  <th className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.items.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-4 font-mono text-xs font-semibold text-slate-900">
                      {order.orderNumber}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-slate-900">
                        {order.customerName}
                      </p>
                      <p className="text-xs text-slate-500">{order.customerEmail}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">
                      {formatDateTime(order.createdAt)}
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-600">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s)
                    </td>
                    <td className="px-5 py-4">
                      <OrderStatusBadge status={order.status} />
                    </td>
                    <td className="px-5 py-4 text-right font-semibold text-slate-900">
                      {formatPrice(order.total)}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <Link
                        href={`/admin/orders/${order._id}`}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="border-t border-slate-100 px-5 pb-6">
            <Pagination
              currentPage={orders.page}
              totalPages={orders.totalPages}
              buildHref={(p) => buildHref({ page: p })}
            />
          </div>
        </div>
      )}
    </div>
  );
}
