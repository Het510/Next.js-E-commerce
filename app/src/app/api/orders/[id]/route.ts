import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAuthenticatedUser } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import {
  getOrderByIdForActor,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { orderStatusUpdateSchema } from "@/lib/validations/order.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";
import type { OrderStatus } from "@/types";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, context: RouteParams) {
  try {
    const actor = await requireAuthenticatedUser();
    const { id } = await context.params;
    const order = await getOrderByIdForActor(id, actor);
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req: NextRequest, context: RouteParams) {
  try {
    const actor = await requireAuthenticatedUser();
    const { id } = await context.params;
    const body = await req.json();

    const parsed = orderStatusUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid status update payload.",
          fieldErrors: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const order = await transitionOrderStatus({
      orderId: id,
      targetStatus: parsed.data.status as OrderStatus,
      reason: parsed.data.reason,
      actor,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${id}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${id}`);
    revalidatePath("/products");

    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
