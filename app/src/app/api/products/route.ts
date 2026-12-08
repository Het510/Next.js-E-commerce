import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionActor, requireAdminUser } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import { createProduct, getProducts } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";

export async function GET(req: NextRequest) {
  try {
    const sp = req.nextUrl.searchParams;
    const actor = await getSessionActor();
    const wantsInactive = sp.get("includeInactive") === "true";

    const result = await getProducts({
      q: sp.get("q") || undefined,
      category: sp.get("category") || undefined,
      subcategory: sp.get("subcategory") || undefined,
      brand: sp.get("brand") || undefined,
      minPrice: sp.get("minPrice") ? Number(sp.get("minPrice")) : undefined,
      maxPrice: sp.get("maxPrice") ? Number(sp.get("maxPrice")) : undefined,
      sort: sp.get("sort") || "newest",
      featured:
        sp.get("featured") === "true"
          ? true
          : sp.get("featured") === "false"
            ? false
            : undefined,
      includeInactive: wantsInactive && actor?.role === "ADMIN",
      page: sp.get("page") ? Number(sp.get("page")) : 1,
      limit: sp.get("limit") ? Number(sp.get("limit")) : 12,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    await requireAdminUser();
    const body = await req.json();
    const parsed = productSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid product data.",
          fieldErrors: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const created = await createProduct(parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
