import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Banknote, Mail, MapPin, User } from "lucide-react";
import { getSessionActor } from "@/lib/auth-guards";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatDateTime, formatPrice } from "@/lib/format";
import { OrderStatusBadge } from "@/components/orders/OrderStatusBadge";
import { OrderTimeline } from "@/components/orders/OrderTimeline";
import { AdminOrderActions } from "@/components/admin/AdminOrderActions";
import { SafeImage } from "@/components/ui/SafeImage";

export const dynamic = "force-dynamic";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const actor = await getSessionActor();
  if (!actor || actor.role !== "ADMIN") redirect("/login");

  const { id } = await params;

  let order;
  try {
    order = await getOrderByIdForActor(id, actor);
  } catch {
    notFound();
  }

  return (
    <div className="space-y-6">
      <Link
        href="/admin/orders"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Orders
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div>
          <span className="font-mono text-xs font-semibold text-amber-700">
            {order.orderNumber}
          </span>
          <h1 className="mt-1 font-serif text-3xl text-slate-900">
            Manage Order
          </h1>
          <p className="mt-1 text-xs text-slate-500">
            Created {formatDateTime(order.createdAt)}
            {order.deliveredAt &&
              ` · Delivered ${formatDateTime(order.deliveredAt)}`}
          </p>
        </div>

        <div className="flex flex-col items-start gap-3 sm:items-end">
          <OrderStatusBadge status={order.status} />
          <AdminOrderActions
            orderId={order._id}
            orderNumber={order.orderNumber}
            currentStatus={order.status}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="font-serif text-xl text-slate-900">Order Items</h2>
            <ul className="mt-4 divide-y divide-slate-100">
              {order.items.map((item, idx) => (
                <li
                  key={`${item.productId}-${idx}`}
                  className="flex items-center gap-4 py-3.5 first:pt-0 last:pb-0"
                >
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <SafeImage src={item.image} alt={item.name} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    {item.variant && (
                      <p className="text-xs text-slate-500">{item.variant}</p>
                    )}
                    <p className="text-xs text-slate-500">
                      Qty {item.quantity} &times; {formatPrice(item.price)}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatPrice(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <User className="h-4 w-4 text-amber-700" />
                Customer
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">
                {order.customerName}
              </p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-600">
                <Mail className="h-3.5 w-3.5" />
                {order.customerEmail}
              </p>

              <div className="mt-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <MapPin className="h-4 w-4 text-amber-700" />
                Shipping Destination
              </div>
              <div className="mt-2 space-y-0.5 text-xs text-slate-600">
                <p className="font-semibold text-slate-800">
                  {order.shippingAddress.fullName}
                </p>
                <p>{order.shippingAddress.address}</p>
                <p>
                  {order.shippingAddress.city}, {order.shippingAddress.state}{" "}
                  {order.shippingAddress.pincode}
                </p>
                <p>Phone: {order.shippingAddress.phone}</p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <Banknote className="h-4 w-4 text-emerald-600" />
                COD Financial Breakdown
              </div>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Payment Method</span>
                  <span className="font-medium text-slate-900">Cash on Delivery</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal</span>
                  <span>{formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Shipping</span>
                  <span>
                    {order.shippingFee === 0 ? "Free" : formatPrice(order.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 text-base font-bold text-slate-900">
                  <span>Order Total</span>
                  <span>{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="mb-5 font-serif text-xl text-slate-900">
              Status History
            </h2>
            <OrderTimeline history={order.statusHistory} />
          </div>
        </div>
      </div>
    </div>
  );
}
