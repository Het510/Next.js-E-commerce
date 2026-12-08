import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSessionActor, requireAdminUser } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import {
  deleteProduct,
  getProductByIdOrSlug,
  updateProduct,
} from "@/lib/services/product.service";
import { productPatchSchema, productSchema } from "@/lib/validations/product.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteParams) {
  try {
    const { id } = await context.params;
    const actor = await getSessionActor();
    const product = await getProductByIdOrSlug(id, {
      includeInactive: actor?.role === "ADMIN",
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: NextRequest, context: RouteParams) {
  try {
    await requireAdminUser();
    const { id } = await context.params;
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

    const updated = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated._id}`);
    revalidatePath(`/products/${updated.slug}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, context: RouteParams) {
  try {
    await requireAdminUser();
    const { id } = await context.params;
    const body = await req.json();

    const parsed = productPatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid product update data.",
          fieldErrors: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const updated = await updateProduct(id, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${updated._id}`);
    revalidatePath(`/products/${updated.slug}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json({ product: updated }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(_req: NextRequest, context: RouteParams) {
  try {
    await requireAdminUser();
    const { id } = await context.params;
    const result = await deleteProduct(id);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
