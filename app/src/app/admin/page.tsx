import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Clock,
  Package,
  RotateCcw,
  ShoppingBag,
  Truck,
  Users,
  XCircle,
} from "lucide-react";
import { getAdminStats } from "@/lib/services/stats.service";
import { formatDate, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin Overview",
};

export default async function AdminOverviewPage() {
  const stats = await getAdminStats();

  const revenueCards = [
    {
      label: "Today's Revenue",
      value: formatPrice(stats.revenue.todayRevenue),
      sub: "Delivered sales minus refunds today",
    },
    {
      label: "Yesterday's Revenue",
      value: formatPrice(stats.revenue.yesterdayRevenue),
      sub: "Settled net COD ledger yesterday",
    },
    {
      label: "This Week's Revenue",
      value: formatPrice(stats.revenue.thisWeekRevenue),
      sub: "Monday to today net revenue",
    },
    {
      label: "Last Week's Revenue",
      value: formatPrice(stats.revenue.lastWeekRevenue),
      sub: "Previous full week net revenue",
    },
  ];

  const metricCards = [
    {
      label: "Total Orders",
      value: stats.orders.totalOrders,
      icon: ShoppingBag,
      tone: "bg-slate-100 text-slate-700",
    },
    {
      label: "Pending Orders",
      value: stats.orders.pendingOrders,
      icon: Clock,
      tone: "bg-amber-100 text-amber-700",
    },
    {
      label: "Confirmed / Shipped",
      value: stats.orders.confirmedShippedOrders,
      icon: Truck,
      tone: "bg-sky-100 text-sky-700",
    },
    {
      label: "Delivered Orders",
      value: stats.orders.deliveredOrders,
      icon: CheckCircle2,
      tone: "bg-emerald-100 text-emerald-700",
    },
    {
      label: "Cancelled / Rejected",
      value: stats.orders.cancelledRejectedOrders,
      icon: XCircle,
      tone: "bg-rose-100 text-rose-700",
    },
    {
      label: "Pending Return Requests",
      value: stats.orders.pendingReturnRequests,
      icon: RotateCcw,
      tone: "bg-orange-100 text-orange-700",
    },
    {
      label: "Total Products",
      value: stats.catalog.totalProducts,
      icon: Package,
      tone: "bg-indigo-100 text-indigo-700",
    },
    {
      label: "Total Customers",
      value: stats.catalog.totalCustomers,
      icon: Users,
      tone: "bg-violet-100 text-violet-700",
    },
    {
      label: "Low-Stock Products",
      value: stats.catalog.lowStockProducts,
      icon: AlertTriangle,
      tone: "bg-amber-100 text-amber-800",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-slate-900">
            Store Operations Overview
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Real-time MongoDB aggregations for orders, inventory, and COD revenue
            ledger.
          </p>
        </div>

        <div className="flex gap-2.5">
          <Link
            href="/admin/orders"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage Orders
          </Link>
          <Link
            href="/admin/products/new"
            className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {/* Revenue Ledger Cards */}
      <section aria-label="Revenue summary">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Banknote className="h-4 w-4 text-emerald-600" />
          <span>Net Revenue Ledger (Delivered Sales &minus; Approved Refunds)</span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {revenueCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {card.label}
              </p>
              <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Operational KPI Cards */}
      <section aria-label="Store statistics">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Orders, Catalog &amp; Customers
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {metricCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <p className="text-xs font-medium text-slate-500">{card.label}</p>
                  <p className="mt-1.5 text-2xl font-bold text-slate-900">
                    {card.value}
                  </p>
                </div>
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${card.tone}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-slate-900">Recent Orders</h2>
            <Link
              href="/admin/orders?status=ALL"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No orders placed yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-xs text-slate-500">
                    <th className="pb-2.5 font-medium">Order #</th>
                    <th className="pb-2.5 font-medium">Customer</th>
                    <th className="pb-2.5 font-medium">Date</th>
                    <th className="pb-2.5 font-medium">Status</th>
                    <th className="pb-2.5 text-right font-medium">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-slate-50/70">
                      <td className="py-3 font-mono text-xs font-semibold">
                        <Link
                          href={`/admin/orders/${order._id}`}
                          className="text-slate-900 hover:text-amber-700"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 text-xs text-slate-600">
                        {order.customerName || order.customerEmail}
                      </td>
                      <td className="py-3 text-xs text-slate-500">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="py-3">
                        <OrderStatusBadge status={order.status} />
                      </td>
                      <td className="py-3 text-right font-semibold text-slate-900">
                        {formatPrice(order.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs xl:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-xl text-slate-900">Low-Stock Alerts</h2>
            <Link
              href="/admin/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 hover:text-slate-900"
            >
              Inventory <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {stats.lowStockItems.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              All active products are well stocked.
            </p>
          ) : (
            <ul className="space-y-3">
              {stats.lowStockItems.map((item) => (
                <li
                  key={item._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-white">
                      <SafeImage src={item.images[0]} alt={item.name} />
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/admin/products/${item._id}/edit`}
                        className="block truncate text-sm font-semibold text-slate-900 hover:text-amber-700"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-slate-500">{item.category}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      item.stock === 0
                        ? "bg-rose-100 text-rose-700"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {item.stock} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
