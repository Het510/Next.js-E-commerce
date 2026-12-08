import type { OrderStatus } from "@/types";

export const ORDER_STATUSES: readonly OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
] as const;

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED", "CANCELLED"],
  CONFIRMED: ["SHIPPED", "REJECTED", "CANCELLED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: ["RETURN_REQUESTED"],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const ADMIN_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CONFIRMED", "REJECTED"],
  CONFIRMED: ["SHIPPED", "REJECTED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: ["RETURNED", "RETURN_REJECTED"],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const USER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  PENDING: ["CANCELLED"],
  CONFIRMED: ["CANCELLED"],
  SHIPPED: [],
  DELIVERED: ["RETURN_REQUESTED"],
  CANCELLED: [],
  REJECTED: [],
  RETURN_REQUESTED: [],
  RETURNED: [],
  RETURN_REJECTED: [],
};

export const STATUSES_REQUIRING_REASON = new Set<OrderStatus>([
  "CANCELLED",
  "REJECTED",
  "RETURN_REQUESTED",
  "RETURNED",
  "RETURN_REJECTED",
]);

export const STOCK_RESTORING_STATUSES = new Set<OrderStatus>([
  "CANCELLED",
  "REJECTED",
  "RETURNED",
]);

export const RETURN_WINDOW_DAYS = 7;

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string }
> = {
  PENDING: {
    label: "Pending",
    description: "Order received and awaiting confirmation.",
    badgeClass: "bg-amber-50 text-amber-800 border-amber-200",
  },
  CONFIRMED: {
    label: "Confirmed",
    description: "Order confirmed and being prepared for dispatch.",
    badgeClass: "bg-sky-50 text-sky-800 border-sky-200",
  },
  SHIPPED: {
    label: "Shipped",
    description: "Package is in transit to your delivery address.",
    badgeClass: "bg-indigo-50 text-indigo-800 border-indigo-200",
  },
  DELIVERED: {
    label: "Delivered",
    description: "Package delivered and Cash on Delivery settled.",
    badgeClass: "bg-emerald-50 text-emerald-800 border-emerald-200",
  },
  CANCELLED: {
    label: "Cancelled",
    description: "Order cancelled by customer.",
    badgeClass: "bg-zinc-100 text-zinc-700 border-zinc-200",
  },
  REJECTED: {
    label: "Rejected",
    description: "Order rejected by store administration.",
    badgeClass: "bg-rose-50 text-rose-800 border-rose-200",
  },
  RETURN_REQUESTED: {
    label: "Return Requested",
    description: "Customer requested a return for review.",
    badgeClass: "bg-orange-50 text-orange-800 border-orange-200",
  },
  RETURNED: {
    label: "Returned",
    description: "Return approved and refund logged.",
    badgeClass: "bg-purple-50 text-purple-800 border-purple-200",
  },
  RETURN_REJECTED: {
    label: "Return Rejected",
    description: "Return request was declined.",
    badgeClass: "bg-red-50 text-red-800 border-red-200",
  },
};

export function isValidTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ALLOWED_ORDER_TRANSITIONS[from]?.includes(to) ?? false;
}

export function canUserTransition(
  from: OrderStatus,
  to: OrderStatus,
  deliveredAt?: Date | string | null
): { allowed: boolean; reason?: string } {
  if (!isValidTransition(from, to)) {
    return { allowed: false, reason: `Transition from ${from} to ${to} is not permitted.` };
  }
  if (!USER_TRANSITIONS[from]?.includes(to)) {
    return { allowed: false, reason: `Customers cannot transition an order to ${to}.` };
  }
  if (to === "RETURN_REQUESTED") {
    if (!deliveredAt) {
      return { allowed: false, reason: "Delivery timestamp is missing for this order." };
    }
    const deliveredDate = new Date(deliveredAt).getTime();
    const diffDays = (Date.now() - deliveredDate) / (1000 * 60 * 60 * 24);
    if (diffDays > RETURN_WINDOW_DAYS) {
      return {
        allowed: false,
        reason: `Returns can only be requested within ${RETURN_WINDOW_DAYS} days of delivery.`,
      };
    }
  }
  return { allowed: true };
}

export function canAdminTransition(
  from: OrderStatus,
  to: OrderStatus
): { allowed: boolean; reason?: string } {
  if (!isValidTransition(from, to)) {
    return { allowed: false, reason: `Transition from ${from} to ${to} is not permitted.` };
  }
  if (!ADMIN_TRANSITIONS[from]?.includes(to)) {
    return { allowed: false, reason: `Admins cannot transition an order from ${from} to ${to}.` };
  }
  return { allowed: true };
}
