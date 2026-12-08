import Link from "next/link";
import { PackageX } from "lucide-react";

export default function ProductNotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-stone-100 text-stone-600">
        <PackageX className="h-7 w-7" />
      </div>
      <h1 className="font-serif text-3xl text-stone-900 sm:text-4xl">
        Product Not Found
      </h1>
      <p className="mt-3 max-w-md text-sm text-stone-600">
        This item is no longer active or the product URL does not exist.
      </p>
      <Link
        href="/products"
        className="mt-7 rounded-full bg-stone-900 px-6 py-3 text-sm font-medium text-white hover:bg-stone-800"
      >
        Browse All Products
      </Link>
    </div>
  );
}
