import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/auth-guards";
import { handleApiError } from "@/lib/api-response";
import { getAdminStats } from "@/lib/services/stats.service";

export async function GET() {
  try {
    await requireAdminUser();
    const stats = await getAdminStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
