"use server";

import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth-guards";
import { handleActionError } from "@/actions/action-utils";
import {
  createReview,
  deleteReview,
  updateReview,
} from "@/lib/services/review.service";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";
import type { ActionResult, ReviewDTO } from "@/types";

export async function createReviewAction(
  productId: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  try {
    const actor = await requireAuthenticatedUser();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix your review input.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const review = await createReview(productId, actor, parsed.data);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: "Thank you for your verified purchase review.",
      data: review,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function updateReviewAction(
  reviewId: string,
  input: ReviewInput
): Promise<ActionResult<ReviewDTO>> {
  try {
    const actor = await requireAuthenticatedUser();
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Please fix your review input.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const review = await updateReview(reviewId, actor, parsed.data);

    revalidatePath(`/products/${review.productId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: "Your review has been updated.",
      data: review,
    };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function deleteReviewAction(
  reviewId: string
): Promise<ActionResult<{ productId: string }>> {
  try {
    const actor = await requireAuthenticatedUser();
    const productId = await deleteReview(reviewId, actor);

    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");

    return {
      success: true,
      message: "Review deleted.",
      data: { productId },
    };
  } catch (error) {
    return handleActionError(error);
  }
}
