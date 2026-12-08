import { z } from "zod";

export const productVariantSchema = z.object({
  name: z.string().trim().min(1, "Variant type is required (e.g. Color or Size)"),
  value: z.string().trim().min(1, "Variant value is required"),
  stock: z.coerce
    .number()
    .int("Variant stock must be a whole number")
    .min(0, "Variant stock cannot be negative"),
});

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Product name must be at least 3 characters")
    .max(180, "Product name cannot exceed 180 characters"),
  slug: z
    .string()
    .trim()
    .min(3, "Slug must be at least 3 characters")
    .max(200, "Slug cannot exceed 200 characters")
    .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens")
    .optional(),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description cannot exceed 4000 characters"),
  price: z.coerce
    .number()
    .positive("Price must be greater than 0")
    .max(1000000, "Price is too high"),
  compareAtPrice: z
    .union([z.coerce.number().positive("Compare-at price must be greater than 0"), z.literal(""), z.null()])
    .optional()
    .transform((val) => (val === "" || val === undefined ? null : val)),
  category: z.string().trim().min(2, "Category is required").max(80),
  subcategory: z.string().trim().min(2, "Subcategory is required").max(80),
  brand: z.string().trim().min(1, "Brand is required").max(80),
  images: z
    .array(z.string().trim().url("Each image must be a valid URL"))
    .min(1, "At least one valid image URL is required"),
  stock: z.coerce
    .number()
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative"),
  variants: z.array(productVariantSchema).default([]),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const productPatchSchema = productSchema.partial();

export type ProductInput = z.infer<typeof productSchema>;
export type ProductPatchInput = z.infer<typeof productPatchSchema>;
