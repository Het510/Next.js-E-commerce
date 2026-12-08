"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Plus, Trash2 } from "lucide-react";
import { productSchema, type ProductInput } from "@/lib/validations/product.schema";
import {
  createProductAction,
  updateProductAction,
} from "@/actions/product.actions";
import { useToast } from "@/components/providers/ToastProvider";
import { Button } from "@/components/ui/Button";
import { slugify } from "@/lib/utils";
import type { ProductDTO } from "@/types";

interface ProductFormProps {
  mode: "create" | "edit";
  initialProduct?: ProductDTO;
}

export function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [imageUrls, setImageUrls] = useState<string[]>(
    initialProduct?.images?.length ? initialProduct.images : [""]
  );

  const form = useForm({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      slug: initialProduct?.slug ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 0,
      compareAtPrice: initialProduct?.compareAtPrice ?? null,
      category: initialProduct?.category ?? "",
      subcategory: initialProduct?.subcategory ?? "",
      brand: initialProduct?.brand ?? "",
      images: initialProduct?.images?.length ? initialProduct.images : [""],
      stock: initialProduct?.stock ?? 0,
      variants: initialProduct?.variants ?? [],
      featured: initialProduct?.featured ?? false,
      isActive: initialProduct?.isActive ?? true,
    },
  });

  const { fields: variantFields, append: appendVariant, remove: removeVariant } =
    useFieldArray({
      control: form.control,
      name: "variants",
    });

  const syncImageUrls = (next: string[]) => {
    setImageUrls(next);
    const cleaned = next.map((u) => u.trim()).filter(Boolean);
    form.setValue("images", cleaned, { shouldValidate: true });
  };

  const onSubmit = async (values: ProductInput) => {
    setServerError(null);
    const cleanedImages = imageUrls.map((u) => u.trim()).filter(Boolean);
    const payload: ProductInput = {
      ...values,
      slug: values.slug?.trim() || slugify(values.name),
      images: cleanedImages,
    };

    const res =
      mode === "create"
        ? await createProductAction(payload)
        : await updateProductAction(initialProduct!._id, payload);

    if (!res.success) {
      if (res.fieldErrors) {
        for (const [field, messages] of Object.entries(res.fieldErrors)) {
          if (messages[0]) {
            form.setError(field as keyof ProductInput, { message: messages[0] });
          }
        }
      }
      setServerError(res.error || "Failed to save product.");
      return;
    }

    toast(
      res.message ||
        (mode === "create" ? "Product created!" : "Product updated!"),
      "success"
    );
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
    >
      {serverError && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{serverError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pf-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Product Name
          </label>
          <input
            id="pf-name"
            type="text"
            {...form.register("name")}
            onChange={(e) => {
              form.register("name").onChange(e);
              if (mode === "create" && !form.getFieldState("slug").isDirty) {
                form.setValue("slug", slugify(e.target.value));
              }
            }}
            placeholder="Sony WH-1000XM5 Headphones"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.name && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-slug"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            URL Slug
          </label>
          <input
            id="pf-slug"
            type="text"
            {...form.register("slug")}
            placeholder="sony-wh-1000xm5-headphones"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.slug && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.slug.message}
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="pf-desc"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Description
          </label>
          <textarea
            id="pf-desc"
            rows={4}
            {...form.register("description")}
            placeholder="Detailed product features, materials, and specifications..."
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.description && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-brand"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Brand
          </label>
          <input
            id="pf-brand"
            type="text"
            {...form.register("brand")}
            placeholder="Sony"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.brand && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.brand.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-category"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Category
          </label>
          <input
            id="pf-category"
            type="text"
            {...form.register("category")}
            placeholder="Electronics"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.category && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-subcategory"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Subcategory
          </label>
          <input
            id="pf-subcategory"
            type="text"
            {...form.register("subcategory")}
            placeholder="Audio"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.subcategory && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.subcategory.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-stock"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Total Stock
          </label>
          <input
            id="pf-stock"
            type="number"
            min={0}
            {...form.register("stock")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.stock && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-price"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Price ($)
          </label>
          <input
            id="pf-price"
            type="number"
            step="0.01"
            min={0.01}
            {...form.register("price")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
          {form.formState.errors.price && (
            <p role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="pf-compare"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
          >
            Compare-At Price ($) (optional)
          </label>
          <input
            id="pf-compare"
            type="number"
            step="0.01"
            min={0}
            {...form.register("compareAtPrice")}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:outline-none"
          />
        </div>
      </div>

      {/* Image URLs */}
      <div className="border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Product Image URLs
          </span>
          <button
            type="button"
            onClick={() => syncImageUrls([...imageUrls, ""])}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Image URL
          </button>
        </div>

        <div className="mt-3 space-y-2.5">
          {imageUrls.map((url, idx) => (
            <div key={idx} className="flex gap-2">
              <input
                type="url"
                value={url}
                aria-label={`Image URL ${idx + 1}`}
                onChange={(e) => {
                  const next = [...imageUrls];
                  next[idx] = e.target.value;
                  syncImageUrls(next);
                }}
                placeholder="https://images.unsplash.com/..."
                className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
              {imageUrls.length > 1 && (
                <button
                  type="button"
                  onClick={() => syncImageUrls(imageUrls.filter((_, i) => i !== idx))}
                  aria-label="Remove image URL"
                  className="rounded-xl border border-slate-200 px-3 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        {form.formState.errors.images && (
          <p role="alert" className="mt-1.5 text-xs text-rose-600">
            {form.formState.errors.images.message ||
              (Array.isArray(form.formState.errors.images)
                ? form.formState.errors.images.find((e) => e?.message)?.message
                : undefined) ||
              "Please enter valid image URLs starting with https://"}
          </p>
        )}
      </div>

      {/* Variants */}
      <div className="border-t border-slate-100 pt-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-700">
            Variants (optional)
          </span>
          <button
            type="button"
            onClick={() => appendVariant({ name: "Color", value: "", stock: 10 })}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Variant
          </button>
        </div>

        {variantFields.length > 0 && (
          <div className="mt-3 space-y-2.5">
            {variantFields.map((field, idx) => (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-7"
              >
                <input
                  type="text"
                  {...form.register(`variants.${idx}.name`)}
                  placeholder="Type (e.g. Color)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                />
                <input
                  type="text"
                  {...form.register(`variants.${idx}.value`)}
                  placeholder="Value (e.g. Black)"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-3"
                />
                <input
                  type="number"
                  min={0}
                  {...form.register(`variants.${idx}.stock`)}
                  placeholder="Stock"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm sm:col-span-1"
                />
                <button
                  type="button"
                  onClick={() => removeVariant(idx)}
                  aria-label="Remove variant"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-500 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Flags */}
      <div className="flex flex-wrap gap-6 border-t border-slate-100 pt-5">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            {...form.register("isActive")}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
          Active (visible in storefront)
        </label>

        <label className="inline-flex items-center gap-2 text-sm font-medium text-slate-700">
          <input
            type="checkbox"
            {...form.register("featured")}
            className="h-4 w-4 rounded border-slate-300 text-slate-900"
          />
          Featured on homepage
        </label>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/admin/products")}
        >
          Cancel
        </Button>
        <Button type="submit" loading={form.formState.isSubmitting}>
          {mode === "create" ? "Create Product" : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
