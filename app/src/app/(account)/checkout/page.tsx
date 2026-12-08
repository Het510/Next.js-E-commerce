import { redirect } from "next/navigation";
import { getSessionActor } from "@/lib/auth-guards";
import { getCartForUser } from "@/lib/services/cart.service";
import { CheckoutForm } from "@/components/store/CheckoutForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Checkout",
};

export default async function CheckoutPage() {
  const actor = await getSessionActor();
  if (!actor) {
    redirect("/login?callbackUrl=/checkout");
  }

  const serverCart = await getCartForUser(actor.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Cash on Delivery
        </span>
        <h1 className="mt-2 font-serif text-4xl text-stone-900">Checkout</h1>
      </div>

      <CheckoutForm
        defaultFullName={actor.name}
        initialServerCart={serverCart}
      />
    </div>
  );
}
