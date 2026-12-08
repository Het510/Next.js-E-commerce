"use server";

import { requireAuthenticatedUser } from "@/lib/auth-guards";
import { handleActionError } from "@/actions/action-utils";
import { getCartForUser, syncCartForUser } from "@/lib/services/cart.service";
import { cartPutSchema, type CartPutInput } from "@/lib/validations/cart.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";
import type { ActionResult, CartItemDTO } from "@/types";

export async function getCartAction(): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const actor = await requireAuthenticatedUser();
    const items = await getCartForUser(actor.id);
    return { success: true, data: items };
  } catch (error) {
    return handleActionError(error);
  }
}

export async function syncCartAction(
  input: CartPutInput
): Promise<ActionResult<CartItemDTO[]>> {
  try {
    const actor = await requireAuthenticatedUser();
    const parsed = cartPutSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: "Invalid cart items.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const items = await syncCartForUser(
      actor.id,
      parsed.data.items,
      parsed.data.mode
    );
    return { success: true, data: items };
  } catch (error) {
    return handleActionError(error);
  }
}
