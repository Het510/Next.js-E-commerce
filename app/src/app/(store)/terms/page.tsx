export const metadata = {
  title: "Terms & Conditions",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
        Store Policies
      </span>
      <h1 className="mt-3 font-serif text-4xl text-stone-900 sm:text-5xl">
        Terms &amp; Conditions
      </h1>

      <div className="mt-8 space-y-8 rounded-3xl border border-stone-200 bg-white p-8 text-sm leading-relaxed text-stone-600">
        <section>
          <h2 className="font-serif text-2xl text-stone-900">1. Cash on Delivery Orders</h2>
          <p className="mt-2">
            All purchases on VALEN &amp; CO. are fulfilled exclusively via Cash on Delivery
            (COD). Order totals, including applicable shipping fees ($12 flat rate for
            orders under $150; complimentary for orders $150+), are calculated at checkout
            using live catalog prices stored on our servers.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-stone-900">2. Cancellations</h2>
          <p className="mt-2">
            Customers may cancel an order while its status is <strong>PENDING</strong> or{" "}
            <strong>CONFIRMED</strong> by providing a cancellation reason. Once an order
            transitions to <strong>SHIPPED</strong>, cancellation is no longer available.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-stone-900">3. 7-Day Returns</h2>
          <p className="mt-2">
            Eligible delivered orders may request a return within <strong>7 days</strong>{" "}
            of the recorded delivery timestamp. All return requests are reviewed by store
            administration and inventory is restored upon approval.
          </p>
        </section>

        <section>
          <h2 className="font-serif text-2xl text-stone-900">4. Verified Reviews</h2>
          <p className="mt-2">
            Product reviews may only be submitted by authenticated customers who have a
            confirmed <strong>DELIVERED</strong> order containing the reviewed item. Each
            customer may maintain one review per product.
          </p>
        </section>
      </div>
    </div>
  );
}
