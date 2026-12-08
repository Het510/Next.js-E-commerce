import mongoose, { Schema, type Document, type Model } from "mongoose";
import type { ProductVariant } from "@/types";

export interface IProduct extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  category: string;
  subcategory: string;
  brand: string;
  images: string[];
  stock: number;
  variants: ProductVariant[];
  featured: boolean;
  isActive: boolean;
  isDeleted: boolean;
  rating: number;
  reviewCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const VariantSchema = new Schema<ProductVariant>(
  {
    name: { type: String, required: true, trim: true },
    value: { type: String, required: true, trim: true },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, maxlength: 180 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: { type: String, required: true, trim: true, maxlength: 4000 },
    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0, default: null },
    category: { type: String, required: true, trim: true },
    subcategory: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    images: {
      type: [String],
      required: true,
      validate: {
        validator: (arr: string[]) => Array.isArray(arr) && arr.length > 0,
        message: "At least one product image URL is required.",
      },
    },
    stock: { type: Number, required: true, min: 0, default: 0 },
    variants: { type: [VariantSchema], default: [] },
    featured: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    isDeleted: { type: Boolean, default: false },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
  },
  {
    timestamps: true,
  }
);

ProductSchema.index({
  name: "text",
  description: "text",
  brand: "text",
  category: "text",
  subcategory: "text",
});
ProductSchema.index({ isActive: 1, isDeleted: 1, category: 1, subcategory: 1, price: 1 });
ProductSchema.index({ isActive: 1, isDeleted: 1, brand: 1 });
ProductSchema.index({ featured: 1, isActive: 1, isDeleted: 1 });
ProductSchema.index({ createdAt: -1 });
ProductSchema.index({ rating: -1 });

export const Product: Model<IProduct> =
  mongoose.models.Product || mongoose.model<IProduct>("Product", ProductSchema);
