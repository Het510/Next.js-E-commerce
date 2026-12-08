import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { Product } from "../src/models/Product";
import { User } from "../src/models/User";

// Load .env.local first, then fallback to .env
dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });
dotenv.config({ path: path.resolve(process.cwd(), ".env") });

interface SeedProduct {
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
  variants: Array<{ name: string; value: string; stock: number }>;
  featured?: boolean;
  isActive?: boolean;
  rating?: number;
  reviewCount?: number;
}

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("ERROR: MONGODB_URI environment variable is not set.");
    console.error("Configure MONGODB_URI in .env.local before running the seed script.");
    process.exit(1);
  }

  const adminName = process.env.ADMIN_NAME || "Store Administrator";
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@valenstore.com").toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || "Admin@123456";

  console.log("Connecting to MongoDB...");
  await mongoose.connect(mongoUri);
  console.log("Connected to MongoDB.");

  try {
    // 1. Seed products from database/product.json idempotently
    const repoProductPath = path.resolve(process.cwd(), "../database/product.json");
    const localProductPath = path.resolve(process.cwd(), "product.json");
    const productJsonPath = fs.existsSync(repoProductPath)
      ? repoProductPath
      : localProductPath;
    if (!fs.existsSync(productJsonPath)) {
      throw new Error(`product.json not found at ${repoProductPath}`);
    }

    const rawProducts = fs.readFileSync(productJsonPath, "utf-8");
    const products: SeedProduct[] = JSON.parse(rawProducts);

    let insertedProducts = 0;
    let skippedProducts = 0;

    for (const item of products) {
      const existing = await Product.findOne({ slug: item.slug.toLowerCase() }).lean();
      if (existing) {
        skippedProducts++;
        continue;
      }

      await Product.create({
        name: item.name,
        slug: item.slug.toLowerCase(),
        description: item.description,
        price: item.price,
        compareAtPrice: item.compareAtPrice ?? null,
        category: item.category,
        subcategory: item.subcategory,
        brand: item.brand,
        images: item.images,
        stock: item.stock,
        variants: item.variants ?? [],
        featured: item.featured ?? false,
        isActive: item.isActive ?? true,
        isDeleted: false,
        rating: item.rating ?? 0,
        reviewCount: item.reviewCount ?? 0,
      });
      insertedProducts++;
    }

    console.log(
      `Products seed complete: ${insertedProducts} inserted, ${skippedProducts} already existed.`
    );

    // 2. Seed initial ADMIN user idempotently
    const existingAdmin = await User.findOne({ email: adminEmail }).lean();
    if (existingAdmin) {
      console.log(`Admin account already exists (${adminEmail}). Skipping creation.`);
    } else {
      const hashedPassword = await bcrypt.hash(adminPassword, 12);
      await User.create({
        name: adminName,
        email: adminEmail,
        password: hashedPassword,
        role: "ADMIN",
        provider: "credentials",
      });
      console.log(`Created initial ADMIN account: ${adminEmail}`);
    }

    console.log("Database seeding finished successfully.");
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error("Seed script failed:", err);
  process.exit(1);
});
