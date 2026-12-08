"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/auth-guards";
import { handleActionError } from "@/actions/action-utils";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import {
  productPatchSchema,
  productSchema,
  type ProductInput,
} from "@/lib/validations/product.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";
import type { ActionResult, ProductDTO } from "@/types";

export async function createProductAction(
  input: ProductInput
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdminUser();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the product form errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const product = await createProduct(parsed.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product created successfully.",
      data: product,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateProductAction(
  id: string,
  input: ProductInput
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdminUser();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix the product form errors.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const product = await updateProduct(id, parsed.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${product._id}`);
    revalidatePath(`/products/${product.slug}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${product._id}/edit`);

    return {
      success: true,
      message: "Product updated successfully.",
      data: product,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function toggleProductActiveAction(
  id: string,
  isActive: boolean
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdminUser();
    const parsed = productPatchSchema.safeParse({ isActive });
    if (!parsed.success) {
      return { success: false, error: "Invalid status value." };
    }

    const product = await updateProduct(id, parsed.data);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${product._id}`);
    revalidatePath("/categories");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: `Product ${isActive ? "activated" : "deactivated"}.`,
      data: product,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function deleteProductAction(
  id: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  try {
    await requireAdminUser();
    const result = await deleteProduct(id);

    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");

    return {
      success: true,
      message: result.message,
      data: { softDeleted: result.softDeleted },
    };
  } catch (error) {
    return handleActionError(error);
  }
}
