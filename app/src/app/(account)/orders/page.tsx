import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Package } from "lucide-react";
import { getSessionActor } from "@/lib/auth-guards";
import { getOrdersForUser } from "@/lib/services/order.service";
import { formatDate, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "My Orders",
};

export default async function OrdersListPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const actor = await getSessionActor();
  if (!actor) redirect("/login?callbackUrl=/orders");

  const sp = await searchParams;
  const page = Number(sp.page || 1);
  const orders = await getOrdersForUser(actor.id, page, 10);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Order History
        </span>
        <h1 className="mt-2 font-serif text-4xl text-stone-900">My Orders</h1>
      </div>

      {orders.items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-7 w-7" />}
          title="No orders yet"
          description="You haven't placed any Cash on Delivery orders yet. Explore our catalog to get started."
          actionLabel="Start Shopping"
          actionHref="/products"
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.items.map((order) => (
              <Link
                key={order._id}
                href={`/orders/${order._id}`}
                className="block rounded-2xl border border-stone-200 bg-white p-5 transition hover:border-stone-300 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                  <div>
                    <p className="text-xs text-stone-500">
                      Placed on {formatDate(order.createdAt)}
                    </p>
                    <p className="mt-0.5 font-mono text-sm font-semibold text-stone-900">
                      {order.orderNumber}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <OrderStatusBadge status={order.status} />
                    <span className="text-base font-bold text-stone-900">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {order.items.slice(0, 3).map((item, idx) => (
                        <div
                          key={`${item.productId}-${idx}`}
                          className="h-12 w-12 overflow-hidden rounded-xl border-2 border-white bg-stone-100"
                        >
                          <SafeImage src={item.image} alt={item.name} />
                        </div>
                      ))}
                    </div>
                    <p className="text-sm text-stone-600">
                      {order.items.reduce((sum, i) => sum + i.quantity, 0)} item(s) &middot; Cash on Delivery
                    </p>
                  </div>

                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-900">
                    View Details <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <Pagination
            currentPage={orders.page}
            totalPages={orders.totalPages}
            buildHref={(p) => (p > 1 ? `/orders?page=${p}` : "/orders")}
          />
        </>
      )}
    </div>
  );
}
