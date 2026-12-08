import { NextRequest, NextResponse } from "next/server";
import { getSessionActor } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import { getProductReviews } from "@/lib/services/review.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteParams) {
  try {
    const { id } = await context.params;
    const actor = await getSessionActor();
    const data = await getProductReviews(id, actor?.id);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
