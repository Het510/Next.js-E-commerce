import "server-only";
import { auth } from "@/lib/auth";
import type { UserRole } from "@/types";

export interface AuthenticatedActor {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export async function getSessionActor(): Promise<AuthenticatedActor | null> {
  const session = await auth();
  if (!session?.user?.id) {
    return null;
  }
  return {
    id: session.user.id,
    name: session.user.name || "Customer",
    email: session.user.email || "",
    image: session.user.image ?? null,
    role: session.user.role || "USER",
  };
}

export async function requireAuthenticatedUser(): Promise<AuthenticatedActor> {
  const actor = await getSessionActor();
  if (!actor) {
    throw new AuthError("Authentication required. Please sign in.", 401);
  }
  return actor;
}

export async function requireAdminUser(): Promise<AuthenticatedActor> {
  const actor = await requireAuthenticatedUser();
  if (actor.role !== "ADMIN") {
    throw new AuthError("Forbidden. Administrator privileges required.", 403);
  }
  return actor;
}

export class AuthError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = "AuthError";
    this.status = status;
  }
}
