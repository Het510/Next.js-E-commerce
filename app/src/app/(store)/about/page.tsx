import Link from "next/link";
import { ShieldCheck, Sparkles, Truck } from "lucide-react";

export const metadata = {
  title: "About Us",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
        Our Philosophy
      </span>
      <h1 className="mt-3 font-serif text-4xl text-stone-900 sm:text-5xl">
        Curated objects designed to outlast trends.
      </h1>
      <p className="mt-6 text-base leading-relaxed text-stone-600">
        VALEN &amp; CO. was founded on a simple conviction: everyday objects should feel
        intentional, repairable, and quietly satisfying to use. Rather than overwhelming
        shoppers with thousands of disposable listings, we partner with specialist makers
        across personal acoustics, tailored apparel, architectural home goods, and outdoor
        equipment.
      </p>

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <Sparkles className="h-6 w-6 text-amber-700" />
          <h2 className="mt-4 font-serif text-2xl text-stone-900">Vetted Craft</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Every product in our catalog is inspected for materials, ergonomics, and
            long-term durability before listing.
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <Truck className="h-6 w-6 text-amber-700" />
          <h2 className="mt-4 font-serif text-2xl text-stone-900">Pay on Arrival</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            We operate 100% Cash on Delivery so you never share card credentials online
            and pay only when your package arrives.
          </p>
        </div>
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <ShieldCheck className="h-6 w-6 text-amber-700" />
          <h2 className="mt-4 font-serif text-2xl text-stone-900">Verified Reviews</h2>
          <p className="mt-2 text-sm leading-relaxed text-stone-600">
            Reviews can only be submitted by customers whose orders have been confirmed as
            delivered, ensuring authentic feedback.
          </p>
        </div>
      </div>

      <div className="mt-12 rounded-3xl bg-stone-900 p-8 text-white sm:p-10">
        <h2 className="font-serif text-3xl">Explore the current edit</h2>
        <p className="mt-2 max-w-xl text-sm text-stone-300">
          Browse our latest arrivals across Electronics, Fashion, Home &amp; Living, and
          Sports &amp; Outdoors.
        </p>
        <Link
          href="/products"
          className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-semibold text-stone-900 hover:bg-stone-200"
        >
          Shop All Products
        </Link>
      </div>
    </div>
  );
}
