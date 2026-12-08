import { CartPageClient } from "@/components/store/CartPageClient";

export const metadata = {
  title: "Shopping Bag",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Review Your Selection
        </span>
        <h1 className="mt-2 font-serif text-4xl text-stone-900">Shopping Bag</h1>
      </div>
      <CartPageClient />
    </div>
  );
}
