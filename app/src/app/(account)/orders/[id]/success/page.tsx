import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CheckCircle2, ArrowRight, Package } from "lucide-react";
import { getSessionActor } from "@/lib/auth-guards";
import { getOrderByIdForActor } from "@/lib/services/order.service";
import { formatPrice } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OrderSuccessPage({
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
    <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-8 ring-emerald-50/50">
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <span className="mt-6 block text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
        Order Confirmed
      </span>
      <h1 className="mt-2 font-serif text-4xl text-stone-900">
        Thank you for your order
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-stone-600">
        We have received your Cash on Delivery order{" "}
        <strong className="font-mono text-stone-900">{order.orderNumber}</strong> and
        reserved your items.
      </p>

      <div className="mt-8 rounded-3xl border border-stone-200 bg-white p-6 text-left shadow-xs">
        <div className="grid grid-cols-2 gap-4 border-b border-stone-100 pb-4 text-sm">
          <div>
            <p className="text-xs text-stone-500">Order Number</p>
            <p className="mt-0.5 font-mono font-semibold text-stone-900">
              {order.orderNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-stone-500">Payable on Delivery</p>
            <p className="mt-0.5 font-bold text-stone-900">
              {formatPrice(order.total)}
            </p>
          </div>
        </div>

        <div className="mt-4 text-sm text-stone-600">
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Delivering To
          </p>
          <p className="mt-1 font-medium text-stone-900">
            {order.shippingAddress.fullName}
          </p>
          <p>
            {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} {order.shippingAddress.pincode}
          </p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href={`/orders/${order._id}`}
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-800"
        >
          <Package className="h-4 w-4" />
          View Order Status
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-800 hover:bg-stone-50"
        >
          Continue Shopping
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
