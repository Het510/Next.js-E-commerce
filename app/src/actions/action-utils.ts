import "server-only";
import { AuthError } from "@/lib/auth-guards";
import { ServiceError } from "@/lib/services/errors";
import type { ActionResult } from "@/types";

export function handleActionError<T = void>(error: unknown): ActionResult<T> {
  if (error instanceof AuthError) {
    return { success: false, error: error.message };
  }
  if (error instanceof ServiceError) {
    return {
      success: false,
      error: error.message,
      fieldErrors: error.fieldErrors,
    };
  }
  console.error("Server Action error:", error);
  return {
    success: false,
    error: "Something went wrong. Please try again.",
  };
}
