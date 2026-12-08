import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import { getCartForUser, syncCartForUser } from "@/lib/services/cart.service";
import { cartPutSchema } from "@/lib/validations/cart.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";

export async function GET() {
  try {
    const actor = await requireAuthenticatedUser();
    const items = await getCartForUser(actor.id);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(req: NextRequest) {
  try {
    const actor = await requireAuthenticatedUser();
    const body = await req.json();
    const parsed = cartPutSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid cart payload.",
          fieldErrors: formatZodErrors(parsed.error),
        },
        { status: 400 }
      );
    }

    const items = await syncCartForUser(actor.id, parsed.data.items, parsed.data.mode);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
