import "server-only";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { slugify } from "@/lib/utils";
import { ServiceError } from "@/lib/services/errors";
import type { ProductInput, ProductPatchInput } from "@/lib/validations/product.schema";
import type { PaginatedResult, ProductDTO } from "@/types";

export interface ProductFilterOptions {
  q?: string;
  category?: string;
  subcategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  featured?: boolean;
  includeInactive?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductCatalogResult extends PaginatedResult<ProductDTO> {
  facets: {
    categories: string[];
    subcategories: string[];
    brands: string[];
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeLabelFilter(value: string): RegExp {
  const cleaned = value.trim().replace(/-/g, "[\\s&-]+");
  return new RegExp(`^${cleaned}$`, "i");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeProduct(doc: any): ProductDTO {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    price: Number(doc.price),
    compareAtPrice:
      doc.compareAtPrice !== undefined && doc.compareAtPrice !== null
        ? Number(doc.compareAtPrice)
        : null,
    category: doc.category,
    subcategory: doc.subcategory,
    brand: doc.brand,
    images: Array.isArray(doc.images) ? doc.images : [],
    stock: Number(doc.stock ?? 0),
    variants: Array.isArray(doc.variants)
      ? doc.variants.map((v: { name: string; value: string; stock: number }) => ({
          name: v.name,
          value: v.value,
          stock: Number(v.stock ?? 0),
        }))
      : [],
    featured: Boolean(doc.featured),
    isActive: Boolean(doc.isActive),
    isDeleted: Boolean(doc.isDeleted),
    rating: Number(doc.rating ?? 0),
    reviewCount: Number(doc.reviewCount ?? 0),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export async function getProducts(
  options: ProductFilterOptions = {}
): Promise<ProductCatalogResult> {
  await connectDB();

  const page = Math.max(1, Number(options.page || 1));
  const limit = Math.min(48, Math.max(1, Number(options.limit || 12)));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {
    isDeleted: { $ne: true },
  };

  if (!options.includeInactive) {
    query.isActive = true;
  }

  if (options.featured !== undefined) {
    query.featured = options.featured;
  }

  if (options.q && options.q.trim()) {
    const regex = new RegExp(escapeRegex(options.q.trim()), "i");
    query.$or = [
      { name: regex },
      { brand: regex },
      { category: regex },
      { subcategory: regex },
      { description: regex },
    ];
  }

  if (options.category && options.category.trim()) {
    query.category = normalizeLabelFilter(options.category);
  }

  if (options.subcategory && options.subcategory.trim()) {
    query.subcategory = normalizeLabelFilter(options.subcategory);
  }

  if (options.brand && options.brand.trim()) {
    query.brand = normalizeLabelFilter(options.brand);
  }

  if (
    (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) ||
    (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice))
  ) {
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceFilter.$gte = Math.max(0, Number(options.minPrice));
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceFilter.$lte = Math.max(0, Number(options.maxPrice));
    }
    query.price = priceFilter;
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options.sort) {
    case "price-asc":
      sortObj = { price: 1, createdAt: -1 };
      break;
    case "price-desc":
      sortObj = { price: -1, createdAt: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, reviewCount: -1, createdAt: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const facetBaseFilter: Record<string, unknown> = {
    isDeleted: { $ne: true },
    ...(options.includeInactive ? {} : { isActive: true }),
  };

  const subcategoryFilter: Record<string, unknown> = {
    ...facetBaseFilter,
    ...(options.category ? { category: normalizeLabelFilter(options.category) } : {}),
  };

  const [docs, total, categories, subcategories, brands] = await Promise.all([
    Product.find(query).sort(sortObj).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
    Product.distinct("category", facetBaseFilter),
    Product.distinct("subcategory", subcategoryFilter),
    Product.distinct("brand", facetBaseFilter),
  ]);

  return {
    items: docs.map(serializeProduct),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
    facets: {
      categories: (categories as string[]).sort((a, b) => a.localeCompare(b)),
      subcategories: (subcategories as string[]).sort((a, b) => a.localeCompare(b)),
      brands: (brands as string[]).sort((a, b) => a.localeCompare(b)),
    },
  };
}

export async function getProductByIdOrSlug(
  idOrSlug: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO | null> {
  await connectDB();

  const filter: Record<string, unknown> = {
    isDeleted: { $ne: true },
  };
  if (!options.includeInactive) {
    filter.isActive = true;
  }

  const isObjectId = mongoose.Types.ObjectId.isValid(idOrSlug);
  const query = isObjectId
    ? { ...filter, $or: [{ _id: idOrSlug }, { slug: idOrSlug.toLowerCase() }] }
    : { ...filter, slug: idOrSlug.toLowerCase() };

  const doc = await Product.findOne(query).lean();
  if (!doc) return null;
  return serializeProduct(doc);
}

export async function getRelatedProducts(
  product: ProductDTO,
  limit = 4
): Promise<ProductDTO[]> {
  await connectDB();
  const docs = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
    isDeleted: { $ne: true },
  })
    .sort({ featured: -1, rating: -1 })
    .limit(limit)
    .lean();

  return docs.map(serializeProduct);
}

export interface CategorySummary {
  name: string;
  slug: string;
  count: number;
  image: string;
  subcategories: Array<{ name: string; slug: string; count: number }>;
}

export async function getHomeStorefrontData() {
  await connectDB();

  const baseFilter = { isActive: true, isDeleted: { $ne: true } };

  const [featuredDocs, newArrivalDocs, categoryAgg] = await Promise.all([
    Product.find({ ...baseFilter, featured: true })
      .sort({ rating: -1, createdAt: -1 })
      .limit(8)
      .lean(),
    Product.find(baseFilter).sort({ createdAt: -1 }).limit(8).lean(),
    Product.aggregate([
      { $match: baseFilter },
      {
        $group: {
          _id: { category: "$category", subcategory: "$subcategory" },
          count: { $sum: 1 },
          image: { $first: { $arrayElemAt: ["$images", 0] } },
        },
      },
      { $sort: { "_id.category": 1, "_id.subcategory": 1 } },
    ]),
  ]);

  const categoryMap = new Map<string, CategorySummary>();
  for (const row of categoryAgg) {
    const catName = String(row._id.category);
    const subName = String(row._id.subcategory);
    const existing = categoryMap.get(catName);
    if (!existing) {
      categoryMap.set(catName, {
        name: catName,
        slug: slugify(catName),
        count: Number(row.count),
        image: row.image || "",
        subcategories: [{ name: subName, slug: slugify(subName), count: Number(row.count) }],
      });
    } else {
      existing.count += Number(row.count);
      existing.subcategories.push({
        name: subName,
        slug: slugify(subName),
        count: Number(row.count),
      });
    }
  }

  return {
    featured: featuredDocs.map(serializeProduct),
    newArrivals: newArrivalDocs.map(serializeProduct),
    categories: Array.from(categoryMap.values()),
  };
}

export async function getAllProductSlugs(): Promise<string[]> {
  await connectDB();
  const docs = await Product.find({ isActive: true, isDeleted: { $ne: true } })
    .select("_id slug")
    .lean();
  return docs.flatMap((d) => [d._id.toString(), d.slug]);
}

export async function createProduct(input: ProductInput): Promise<ProductDTO> {
  await connectDB();

  let slug = input.slug ? slugify(input.slug) : slugify(input.name);
  const existingSlug = await Product.findOne({ slug }).lean();
  if (existingSlug) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const created = await Product.create({
    ...input,
    slug,
    isDeleted: false,
  });

  return serializeProduct(created);
}

export async function updateProduct(
  id: string,
  input: ProductPatchInput
): Promise<ProductDTO> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }

  const existing = await Product.findOne({ _id: id, isDeleted: { $ne: true } });
  if (!existing) {
    throw new ServiceError("Product not found.", 404);
  }

  if (input.slug && slugify(input.slug) !== existing.slug) {
    const candidateSlug = slugify(input.slug);
    const duplicate = await Product.findOne({
      slug: candidateSlug,
      _id: { $ne: id },
    }).lean();
    if (duplicate) {
      throw new ServiceError("Another product already uses this slug.", 409, {
        slug: ["Slug is already taken."],
      });
    }
    existing.slug = candidateSlug;
  }

  if (input.name !== undefined) existing.name = input.name;
  if (input.description !== undefined) existing.description = input.description;
  if (input.price !== undefined) existing.price = input.price;
  if (input.compareAtPrice !== undefined) existing.compareAtPrice = input.compareAtPrice;
  if (input.category !== undefined) existing.category = input.category;
  if (input.subcategory !== undefined) existing.subcategory = input.subcategory;
  if (input.brand !== undefined) existing.brand = input.brand;
  if (input.images !== undefined) existing.images = input.images;
  if (input.stock !== undefined) existing.stock = input.stock;
  if (input.variants !== undefined) existing.variants = input.variants;
  if (input.featured !== undefined) existing.featured = input.featured;
  if (input.isActive !== undefined) existing.isActive = input.isActive;

  await existing.save();
  return serializeProduct(existing);
}

export async function deleteProduct(
  id: string
): Promise<{ softDeleted: boolean; message: string }> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID.", 400);
  }

  const product = await Product.findById(id);
  if (!product || product.isDeleted) {
    throw new ServiceError("Product not found.", 404);
  }

  const referencedByOrder = await Order.exists({
    "items.productId": new mongoose.Types.ObjectId(id),
  });

  if (referencedByOrder) {
    product.isDeleted = true;
    product.isActive = false;
    await product.save();
    return {
      softDeleted: true,
      message:
        "Product is referenced by existing orders and was archived (soft-deleted) to preserve order history.",
    };
  }

  await Product.deleteOne({ _id: id });
  return {
    softDeleted: false,
    message: "Product permanently deleted.",
  };
}
