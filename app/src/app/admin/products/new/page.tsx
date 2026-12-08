import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata = {
  title: "Add Product",
};

export default function AdminNewProductPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/admin/products"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Products
      </Link>

      <div>
        <h1 className="font-serif text-3xl text-slate-900">Add New Product</h1>
        <p className="mt-1 text-sm text-slate-500">
          Publish a new item with image URLs, variants, pricing, and live inventory.
        </p>
      </div>

      <ProductForm mode="create" />
    </div>
  );
}
