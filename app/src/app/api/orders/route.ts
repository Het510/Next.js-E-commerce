import { NextRequest, NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import { getAdminOrders, getOrdersForUser } from "@/lib/services/order.service";

export async function GET(req: NextRequest) {
  try {
    const actor = await requireAuthenticatedUser();
    const sp = req.nextUrl.searchParams;
    const page = sp.get("page") ? Number(sp.get("page")) : 1;
    const limit = sp.get("limit") ? Number(sp.get("limit")) : 10;

    if (actor.role === "ADMIN" && sp.get("scope") === "all") {
      const orders = await getAdminOrders({
        status: sp.get("status") || undefined,
        search: sp.get("search") || undefined,
        page,
        limit,
      });
      return NextResponse.json(orders, { status: 200 });
    }

    const orders = await getOrdersForUser(actor.id, page, limit);
    return NextResponse.json(orders, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
