import { ORDER_STATUS_META } from "@/lib/order-status";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/types";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const meta = ORDER_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-0.5 text-xs font-semibold",
        meta.badgeClass,
        className
      )}
    >
      {meta.label}
    </span>
  );
}
