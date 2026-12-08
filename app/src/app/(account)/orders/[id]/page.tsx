import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, MapPin, Banknote } from "lucide-react";
import { getSessionActor } from "@/lib/auth-guards";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { OrderActionsClient } from "@/components/orders/OrderActionsClient";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getSessionActor();
  if (!actor) redirect("/login");

  const { id } = await params;

  let order;
  try {
    order = await getOrderByIdForActor(id, actor);
  } catch {
    notFound();
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-stone-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to My Orders
      </Link>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-amber-700">
            {order.orderNumber}
          </span>
          <h1 className="mt-1 font-serif text-3xl text-stone-900 sm:text-4xl">
            Order Details
          </h1>
          <p className="mt-1 text-sm text-stone-500">
            Placed on {formatDateTime(order.createdAt)}
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <OrderStatusBadge status={order.status} />
          <OrderActionsClient
            orderId={order._id}
            currentStatus={order.status}
            deliveredAt={order.deliveredAt}
          />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Items & Address */}
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="font-serif text-2xl text-stone-900">Items Ordered</h2>
            <ul className="mt-4 divide-y divide-stone-100">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.productId}-${idx}`}
                  className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"
                >
                  <Link
                    href={`/products/${item.slug || item.productId}`}
                    className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100"
                  >
                    <SafeImage src={item.image} alt={item.name} />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.slug || item.productId}`}
                      className="text-sm font-semibold text-stone-900 hover:text-amber-800"
                    >
                      {item.name}
                    </Link>
                    {item.variant && (
                      <p className="text-xs text-stone-500">{item.variant}</p>
                    )}
                    <p className="mt-0.5 text-xs text-stone-500">
                      Qty {item.quantity} &times; {formatPrice(item.price)}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-stone-900">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                    {order.status === "DELIVERED" && (
                      <Link
                        href={`/products/${item.slug || item.productId}#reviews`}
                        className="mt-1 block text-[11px] font-medium text-amber-700 hover:underline"
                      >
                        Write Review
                      </Link>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <MapPin className="h-4 w-4 text-amber-700" />
                Shipping Address
              </div>
              <div className="mt-3 space-y-1 text-sm text-stone-700">
                <p className="font-semibold text-stone-900">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.address}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.pincode}
                </p>
                <p className="text-xs text-stone-500">
                  Phone: {order.shippingAddress.phone}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-500">
                <Banknote className="h-4 w-4 text-amber-700" />
                Payment Summary
              </div>
              <div className="mt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Method</span>
                  <span className="font-medium text-stone-900">Cash on Delivery</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span>
                    {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-stone-100 pt-2 font-bold text-stone-900">
                  <span>Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Timeline */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="mb-5 font-serif text-2xl text-stone-900">
              Status Timeline
            </h2>
            <OrderTimeline history={order.statusHistory} />
          </div>
        </div>
      </div>
    </div>
  );
}
