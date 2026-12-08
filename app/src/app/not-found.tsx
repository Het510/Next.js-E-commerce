import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";

export default function GlobalNotFound() {
  return (
    <div className="flex min-h-[75vh] flex-col items-center justify-center px-6 py-20 text-center">
      <span className="text-xs font-semibold uppercase tracking-[0.25em] text-amber-700">
        404 — Page Not Found
      </span>
      <h1 className="mt-3 font-serif text-4xl text-stone-900 sm:text-5xl">
        This page could not be found
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-stone-600">
        The product, category, or page you requested may have moved or no longer exists.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white transition hover:bg-stone-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Link>
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-6 py-3 text-sm font-medium text-stone-800 transition hover:bg-stone-50"
        >
          <Search className="h-4 w-4" />
          Browse Catalog
        </Link>
      </div>
    </div>
  );
}
