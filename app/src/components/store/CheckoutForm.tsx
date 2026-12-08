"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Banknote, Lock, ShoppingBag, Truck } from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { checkoutSchema, type CheckoutInput } from "@/lib/validations/order.schema";
import { placeOrderAction } from "@/actions/order.actions";
import { calculateShippingFee, formatPrice } from "@/lib/format";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { SafeImage } from "@/components/ui/SafeImage";
import { EmptyState } from "@/components/ui/EmptyState";
import type { CartItemDTO } from "@/types";

interface CheckoutFormProps {
  defaultFullName: string;
  initialServerCart: CartItemDTO[];
}

export function CheckoutForm({
  defaultFullName,
  initialServerCart,
}: CheckoutFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const storeItems = useCartStore((s) => s.items);
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const isSyncing = useCartStore((s) => s.isSyncing);
  const clearCart = useCartStore((s) => s.clearCart);

  const [submitError, setSubmitError] = useState<string | null>(null);

  const activeItems =
    hasHydrated && storeItems.length > 0 ? storeItems : initialServerCart;

  const subtotal = activeItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const shippingFee = calculateShippingFee(subtotal);
  const total = subtotal + shippingFee;

  const form = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      fullName: defaultFullName,
      phone: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
    },
  });

  const onSubmit = async (values: CheckoutInput) => {
    setSubmitError(null);

    // Ensure any local cart updates are flushed to MongoDB before placing order
    if (isSyncing) {
      toast("Please wait a moment while your bag finishes syncing.", "info");
      return;
    }

    const res = await placeOrderAction(values);

    if (!res.success || !res.data) {
      if (res.fieldErrors) {
        for (const [field, messages] of Object.entries(res.fieldErrors)) {
          if (field in values && messages[0]) {
            form.setError(field as keyof CheckoutInput, { message: messages[0] });
          }
        }
      }
      setSubmitError(res.error || "Unable to place order. Please try again.");
      return;
    }

    // Clear local cart after successful order
    clearCart();
    toast("Order placed successfully!", "success");
    router.push(`/orders/${res.data._id}/success`);
    router.refresh();
  };

  if (hasHydrated && !isSyncing && activeItems.length === 0) {
    return (
      <EmptyState
        icon={<ShoppingBag className="h-7 w-7" />}
        title="Your bag is empty"
        description="Add products to your shopping bag before proceeding to Cash on Delivery checkout."
        actionLabel="Browse Products"
        actionHref="/products"
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Shipping Form */}
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        noValidate
        className="space-y-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8 lg:col-span-7"
      >
        <div>
          <h2 className="font-serif text-2xl text-stone-900">
            Delivery Information
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Enter the recipient details and street address for Cash on Delivery.
          </p>
        </div>

        {submitError && (
          <div
            role="alert"
            className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label
              htmlFor="co-fullname"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              Full Name
            </label>
            <input
              id="co-fullname"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(form.formState.errors.fullName)}
              aria-describedby={
                form.formState.errors.fullName ? "co-fullname-err" : undefined
              }
              {...form.register("fullName")}
              placeholder="Alex Mercer"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {form.formState.errors.fullName && (
              <p id="co-fullname-err" role="alert" className="mt-1 text-xs text-rose-600">
                {form.formState.errors.fullName.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="co-phone"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              Phone Number
            </label>
            <input
              id="co-phone"
              type="tel"
              autoComplete="tel"
              aria-invalid={Boolean(form.formState.errors.phone)}
              aria-describedby={
                form.formState.errors.phone ? "co-phone-err" : undefined
              }
              {...form.register("phone")}
              placeholder="+1 555 234 5678"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {form.formState.errors.phone && (
              <p id="co-phone-err" role="alert" className="mt-1 text-xs text-rose-600">
                {form.formState.errors.phone.message}
              </p>
            )}
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="co-address"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              Street Address
            </label>
            <textarea
              id="co-address"
              rows={2}
              autoComplete="street-address"
              aria-invalid={Boolean(form.formState.errors.address)}
              aria-describedby={
                form.formState.errors.address ? "co-address-err" : undefined
              }
              {...form.register("address")}
              placeholder="House/Apartment No., Street, Landmark"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {form.formState.errors.address && (
              <p id="co-address-err" role="alert" className="mt-1 text-xs text-rose-600">
                {form.formState.errors.address.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="co-city"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              City
            </label>
            <input
              id="co-city"
              type="text"
              autoComplete="address-level2"
              aria-invalid={Boolean(form.formState.errors.city)}
              aria-describedby={
                form.formState.errors.city ? "co-city-err" : undefined
              }
              {...form.register("city")}
              placeholder="New York"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {form.formState.errors.city && (
              <p id="co-city-err" role="alert" className="mt-1 text-xs text-rose-600">
                {form.formState.errors.city.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="co-state"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              State
            </label>
            <input
              id="co-state"
              type="text"
              autoComplete="address-level1"
              aria-invalid={Boolean(form.formState.errors.state)}
              aria-describedby={
                form.formState.errors.state ? "co-state-err" : undefined
              }
              {...form.register("state")}
              placeholder="NY"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {form.formState.errors.state && (
              <p id="co-state-err" role="alert" className="mt-1 text-xs text-rose-600">
                {form.formState.errors.state.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="co-pincode"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              Pincode / ZIP
            </label>
            <input
              id="co-pincode"
              type="text"
              autoComplete="postal-code"
              aria-invalid={Boolean(form.formState.errors.pincode)}
              aria-describedby={
                form.formState.errors.pincode ? "co-pincode-err" : undefined
              }
              {...form.register("pincode")}
              placeholder="10013"
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
            />
            {form.formState.errors.pincode && (
              <p id="co-pincode-err" role="alert" className="mt-1 text-xs text-rose-600">
                {form.formState.errors.pincode.message}
              </p>
            )}
          </div>
        </div>

        {/* COD Payment Method Box */}
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white">
              <Banknote className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-900">
                Cash on Delivery (COD) Only
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                No online card payment required. Pay{" "}
                <strong>{formatPrice(total)}</strong> in cash or verified doorstep
                receipt when your order arrives.
              </p>
            </div>
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          loading={form.formState.isSubmitting || isSyncing}
          className="w-full"
        >
          <Lock className="h-4 w-4" />
          Place Order (Cash on Delivery)
        </Button>
      </form>

      {/* Order Summary Sidebar */}
      <aside className="lg:col-span-5">
        <div className="sticky top-24 rounded-3xl border border-stone-200 bg-white p-6 shadow-xs sm:p-7">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <h2 className="font-serif text-2xl text-stone-900">Order Summary</h2>
            <Link
              href="/cart"
              className="text-xs font-medium text-amber-700 hover:underline"
            >
              Edit Bag
            </Link>
          </div>

          <ul className="my-5 max-h-80 space-y-3.5 overflow-y-auto pr-1">
            {activeItems.map((item) => (
              <li
                key={`${item.productId}-${item.variant || "default"}`}
                className="flex items-center gap-3.5"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                  <SafeImage src={item.image} alt={item.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-stone-900">
                    {item.name}
                  </p>
                  {item.variant && (
                    <p className="text-xs text-stone-500">{item.variant}</p>
                  )}
                  <p className="text-xs text-stone-500">Qty: {item.quantity}</p>
                </div>
                <span className="text-sm font-semibold text-stone-900">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="space-y-2.5 border-t border-stone-100 pt-4 text-sm">
            <div className="flex justify-between text-stone-600">
              <span>Subtotal</span>
              <span className="font-medium text-stone-900">{formatPrice(subtotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Shipping Fee</span>
              <span className="font-medium text-stone-900">
                {shippingFee === 0 ? "Free" : formatPrice(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-stone-100 pt-3 text-base font-bold text-stone-900">
              <span>Payable on Delivery</span>
              <span>{formatPrice(total)}</span>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-xl bg-stone-50 px-3.5 py-2.5 text-xs text-stone-600">
            <Truck className="h-4 w-4 text-amber-700" />
            <span>Final totals are verified server-side against live inventory.</span>
          </div>
        </div>
      </aside>
    </div>
  );
}
