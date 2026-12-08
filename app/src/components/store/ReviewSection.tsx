"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Edit3, Star, Trash2 } from "lucide-react";
import {
  createReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/review.actions";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review.schema";
import { useToast } from "@/components/providers/ToastProvider";
import { formatDate } from "@/lib/format";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import type { ReviewDTO } from "@/types";

interface ReviewSectionProps {
  productId: string;
  reviews: ReviewDTO[];
  canReview: boolean;
  hasPurchased: boolean;
  userReview: ReviewDTO | null;
  currentUserId?: string;
  averageRating: number;
  reviewCount: number;
}

export function ReviewSection({
  productId,
  reviews,
  canReview,
  hasPurchased,
  userReview,
  currentUserId,
  averageRating,
  reviewCount,
}: ReviewSectionProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const form = useForm({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: userReview?.rating ?? 5,
      comment: userReview?.comment ?? "",
    },
  });

  const watchedRating = useWatch({ control: form.control, name: "rating" });
  const selectedRating = Number(watchedRating || 5);

  const onSubmit = async (values: ReviewInput) => {
    const res = editingReviewId
      ? await updateReviewAction(editingReviewId, values)
      : await createReviewAction(productId, values);

    if (!res.success) {
      toast(res.error || "Could not save review", "error");
      return;
    }

    toast(res.message || "Review saved!", "success");
    setEditingReviewId(null);
    form.reset({ rating: 5, comment: "" });
    router.refresh();
  };

  const startEdit = (review: ReviewDTO) => {
    setEditingReviewId(review._id);
    form.reset({
      rating: review.rating,
      comment: review.comment,
    });
  };

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    const res = await deleteReviewAction(reviewId);
    setDeletingId(null);

    if (!res.success) {
      toast(res.error || "Could not delete review", "error");
      return;
    }
    toast("Review deleted", "info");
    if (editingReviewId === reviewId) {
      setEditingReviewId(null);
      form.reset({ rating: 5, comment: "" });
    }
    router.refresh();
  };

  const showForm = canReview || editingReviewId !== null;

  return (
    <section id="reviews" className="mt-16 border-t border-stone-200 pt-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Summary & Form */}
        <div className="lg:col-span-5">
          <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
            Verified Customer Feedback
          </span>
          <h2 className="mt-2 font-serif text-3xl text-stone-900">
            Customer Reviews
          </h2>

          <div className="mt-4 flex items-center gap-4 rounded-2xl border border-stone-200 bg-white p-5">
            <div className="text-4xl font-bold text-stone-900">
              {averageRating.toFixed(1)}
            </div>
            <div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={cn(
                      "h-4 w-4",
                      star <= Math.round(averageRating)
                        ? "fill-amber-500 text-amber-500"
                        : "text-stone-300"
                    )}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-stone-500">
                Based on {reviewCount} verified review{reviewCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          {showForm ? (
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-6 space-y-4 rounded-2xl border border-stone-200 bg-white p-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-stone-900">
                  {editingReviewId ? "Edit Your Review" : "Write a Verified Review"}
                </h3>
                {editingReviewId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReviewId(null);
                      form.reset({ rating: 5, comment: "" });
                    }}
                    className="text-xs text-stone-500 hover:text-stone-900"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-medium text-stone-700">
                  Rating
                </span>
                <div className="flex items-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        form.setValue("rating", star, { shouldValidate: true })
                      }
                      aria-label={`Rate ${star} stars`}
                      className="rounded p-1 transition hover:scale-110"
                    >
                      <Star
                        className={cn(
                          "h-6 w-6",
                          star <= selectedRating
                            ? "fill-amber-500 text-amber-500"
                            : "text-stone-300"
                        )}
                      />
                    </button>
                  ))}
                </div>
                {form.formState.errors.rating && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.rating.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="mb-1.5 block text-xs font-medium text-stone-700"
                >
                  Your Review
                </label>
                <textarea
                  id="review-comment"
                  rows={4}
                  {...form.register("comment")}
                  placeholder="Share how this product performs in daily use..."
                  className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
                />
                {form.formState.errors.comment && (
                  <p role="alert" className="mt-1 text-xs text-rose-600">
                    {form.formState.errors.comment.message}
                  </p>
                )}
              </div>

              <Button
                type="submit"
                loading={form.formState.isSubmitting}
                className="w-full"
              >
                {editingReviewId ? "Update Review" : "Submit Review"}
              </Button>
            </form>
          ) : (
            <div className="mt-6 rounded-2xl border border-stone-200 bg-stone-50 p-5 text-xs leading-relaxed text-stone-600">
              {userReview ? (
                <p>
                  You have already submitted a verified review for this product. You can
                  edit or delete it in the list on the right.
                </p>
              ) : hasPurchased ? (
                <p>Your purchase eligibility is verified.</p>
              ) : (
                <p>
                  Only customers with a <strong>delivered order</strong> containing this
                  product can post a verified purchase review.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Review List */}
        <div className="space-y-4 lg:col-span-7">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white/70 p-10 text-center">
              <p className="font-serif text-2xl text-stone-900">No reviews yet</p>
              <p className="mt-1 text-sm text-stone-500">
                Be the first verified buyer to share feedback on this product.
              </p>
            </div>
          ) : (
            reviews.map((review) => {
              const isOwn = currentUserId && review.userId === currentUserId;
              return (
                <article
                  key={review._id}
                  className="rounded-2xl border border-stone-200 bg-white p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-stone-900">
                          {review.userName}
                        </span>
                        {review.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-stone-400">
                        {formatDate(review.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "h-3.5 w-3.5",
                              star <= review.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-stone-200"
                            )}
                          />
                        ))}
                      </div>

                      {isOwn && (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(review)}
                            aria-label="Edit your review"
                            className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={deletingId === review._id}
                            onClick={() => handleDelete(review._id)}
                            aria-label="Delete your review"
                            className="rounded-lg p-1.5 text-stone-500 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-stone-700">
                    {review.comment}
                  </p>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
