import { z } from "zod";

export const cartSyncItemSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().max(120).optional().default(""),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(99),
});

export const cartPutSchema = z.object({
  items: z.array(cartSyncItemSchema),
  mode: z.enum(["replace", "merge"]).default("replace"),
});

export type CartSyncItemInput = z.infer<typeof cartSyncItemSchema>;
export type CartPutInput = z.infer<typeof cartPutSchema>;
