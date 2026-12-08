import "server-only";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review } from "@/models/Review";
import { ServiceError } from "@/lib/services/errors";
import type { ReviewInput } from "@/lib/validations/review.schema";
import type { AuthenticatedActor } from "@/lib/auth-guards";
import type { ReviewDTO } from "@/types";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function serializeReview(doc: any): ReviewDTO {
  return {
    _id: doc._id.toString(),
    productId: doc.productId.toString(),
    userId: doc.userId.toString(),
    userName: doc.userName,
    userImage: doc.userImage ?? null,
    rating: Number(doc.rating),
    comment: doc.comment,
    verifiedPurchase: Boolean(doc.verifiedPurchase),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
  };
}

export async function recalculateProductRating(productId: string): Promise<void> {
  const objectId = new mongoose.Types.ObjectId(productId);
  const stats = await Review.aggregate([
    { $match: { productId: objectId } },
    {
      $group: {
        _id: "$productId",
        avgRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);

  const avgRating = stats[0]?.avgRating ? Number(stats[0].avgRating.toFixed(1)) : 0;
  const reviewCount = stats[0]?.reviewCount ? Number(stats[0].reviewCount) : 0;

  await Product.updateOne(
    { _id: objectId },
    { $set: { rating: avgRating, reviewCount } }
  );
}

export async function resolveProductObjectId(idOrSlug: string): Promise<string | null> {
  await connectDB();
  if (mongoose.Types.ObjectId.isValid(idOrSlug)) {
    const byId = await Product.findOne({ _id: idOrSlug, isDeleted: { $ne: true } })
      .select("_id")
      .lean();
    if (byId) return byId._id.toString();
  }
  const bySlug = await Product.findOne({
    slug: idOrSlug.toLowerCase(),
    isDeleted: { $ne: true },
  })
    .select("_id")
    .lean();
  return bySlug ? bySlug._id.toString() : null;
}

export async function getProductReviews(
  idOrSlug: string,
  currentUserId?: string
): Promise<{
  reviews: ReviewDTO[];
  canReview: boolean;
  hasPurchased: boolean;
  userReview: ReviewDTO | null;
}> {
  await connectDB();

  const productId = await resolveProductObjectId(idOrSlug);
  if (!productId) {
    throw new ServiceError("Product not found.", 404);
  }

  const docs = await Review.find({ productId }).sort({ createdAt: -1 }).lean();
  const reviews = docs.map(serializeReview);

  let hasPurchased = false;
  let userReview: ReviewDTO | null = null;

  if (currentUserId && mongoose.Types.ObjectId.isValid(currentUserId)) {
    userReview = reviews.find((r) => r.userId === currentUserId) ?? null;
    const deliveredOrder = await Order.exists({
      userId: new mongoose.Types.ObjectId(currentUserId),
      status: "DELIVERED",
      "items.productId": new mongoose.Types.ObjectId(productId),
    });
    hasPurchased = Boolean(deliveredOrder);
  }

  return {
    reviews,
    hasPurchased,
    canReview: hasPurchased && !userReview,
    userReview,
  };
}

export async function createReview(
  productId: string,
  actor: AuthenticatedActor,
  input: ReviewInput
): Promise<ReviewDTO> {
  await connectDB();

  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError("Invalid product ID.", 400);
  }

  const productExists = await Product.exists({
    _id: productId,
    isDeleted: { $ne: true },
  });
  if (!productExists) {
    throw new ServiceError("Product not found.", 404);
  }

  const hasDeliveredOrder = await Order.exists({
    userId: new mongoose.Types.ObjectId(actor.id),
    status: "DELIVERED",
    "items.productId": new mongoose.Types.ObjectId(productId),
  });

  if (!hasDeliveredOrder) {
    throw new ServiceError(
      "Only customers with a delivered order for this product can leave a review.",
      403
    );
  }

  const existingReview = await Review.findOne({
    productId,
    userId: actor.id,
  }).lean();

  if (existingReview) {
    throw new ServiceError(
      "You have already reviewed this product. You can edit your existing review instead.",
      409
    );
  }

  const created = await Review.create({
    productId,
    userId: actor.id,
    userName: actor.name,
    userImage: actor.image ?? null,
    rating: input.rating,
    comment: input.comment,
    verifiedPurchase: true,
  });

  await recalculateProductRating(productId);
  return serializeReview(created);
}

export async function updateReview(
  reviewId: string,
  actor: AuthenticatedActor,
  input: ReviewInput
): Promise<ReviewDTO> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Invalid review ID.", 400);
  }

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (review.userId.toString() !== actor.id) {
    throw new ServiceError("You can only edit your own reviews.", 403);
  }

  review.rating = input.rating;
  review.comment = input.comment;
  await review.save();

  await recalculateProductRating(review.productId.toString());
  return serializeReview(review);
}

export async function deleteReview(
  reviewId: string,
  actor: AuthenticatedActor
): Promise<string> {
  await connectDB();
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Invalid review ID.", 400);
  }

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found.", 404);
  }

  if (review.userId.toString() !== actor.id && actor.role !== "ADMIN") {
    throw new ServiceError("You can only delete your own reviews.", 403);
  }

  const productId = review.productId.toString();
  await Review.deleteOne({ _id: review._id });
  await recalculateProductRating(productId);
  return productId;
}
