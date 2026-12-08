import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const checkoutSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(100, "Full name cannot exceed 100 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,20}$/, "Please enter a valid phone number"),
  address: z
    .string()
    .trim()
    .min(5, "Street address must be at least 5 characters")
    .max(300, "Address cannot exceed 300 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(100, "City cannot exceed 100 characters"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(100, "State cannot exceed 100 characters"),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{5,6}$/, "Pincode must be 5 or 6 digits"),
});

export const orderStatusUpdateSchema = z.object({
  status: z.enum(ORDER_STATUSES as [string, ...string[]]),
  reason: z.string().trim().max(500, "Reason cannot exceed 500 characters").optional(),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type OrderStatusUpdateInput = z.infer<typeof orderStatusUpdateSchema>;
