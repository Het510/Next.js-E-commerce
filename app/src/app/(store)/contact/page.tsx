import { Mail, MapPin, Phone, Clock } from "lucide-react";

export const metadata = {
  title: "Contact Us",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
        Concierge Support
      </span>
      <h1 className="mt-3 font-serif text-4xl text-stone-900 sm:text-5xl">
        Get in Touch
      </h1>
      <p className="mt-4 max-w-2xl text-sm leading-relaxed text-stone-600">
        Have a question about an order, Cash on Delivery dispatch, or a 7-day return
        request? Reach our customer care team through any of the channels below.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <Mail className="h-5 w-5 text-amber-700" />
          <h2 className="mt-3 text-base font-semibold text-stone-900">Email Support</h2>
          <p className="mt-1 text-sm text-stone-600">concierge@valenstore.com</p>
          <p className="mt-2 text-xs text-stone-400">Typical response under 4 business hours.</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <Phone className="h-5 w-5 text-amber-700" />
          <h2 className="mt-3 text-base font-semibold text-stone-900">Phone Desk</h2>
          <p className="mt-1 text-sm text-stone-600">+1 (800) 555-0194</p>
          <p className="mt-2 text-xs text-stone-400">For urgent delivery or return coordination.</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <Clock className="h-5 w-5 text-amber-700" />
          <h2 className="mt-3 text-base font-semibold text-stone-900">Operating Hours</h2>
          <p className="mt-1 text-sm text-stone-600">Monday – Saturday, 9:00 AM – 7:00 PM</p>
          <p className="mt-2 text-xs text-stone-400">Closed on public holidays.</p>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6">
          <MapPin className="h-5 w-5 text-amber-700" />
          <h2 className="mt-3 text-base font-semibold text-stone-900">Fulfillment Studio</h2>
          <p className="mt-1 text-sm text-stone-600">
            420 Mercer Street, Suite 4B, New York, NY 10013
          </p>
          <p className="mt-2 text-xs text-stone-400">Dispatch &amp; quality inspection hub.</p>
        </div>
      </div>
    </div>
  );
}
