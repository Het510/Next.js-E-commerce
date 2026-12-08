"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ADMIN_TRANSITIONS,
  ORDER_STATUS_META,
  STATUSES_REQUIRING_REASON,
} from "@/lib/order-status";
import { adminUpdateOrderStatusAction } from "@/actions/order.actions";
import { useToast } from "@/components/providers/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { OrderStatus } from "@/types";

interface AdminOrderActionsProps {
  orderId: string;
  orderNumber: string;
  currentStatus: OrderStatus;
}

const ACTION_LABELS: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Confirm Order",
  SHIPPED: "Mark as Shipped",
  DELIVERED: "Mark as Delivered",
  REJECTED: "Reject Order",
  RETURNED: "Approve Return",
  RETURN_REJECTED: "Reject Return",
};

export function AdminOrderActions({
  orderId,
  orderNumber,
  currentStatus,
}: AdminOrderActionsProps) {
  const router = useRouter();
  const { toast } = useToast();

  const allowedTargets = ADMIN_TRANSITIONS[currentStatus] || [];

  const [selectedTarget, setSelectedTarget] = useState<OrderStatus | null>(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requiresReason = selectedTarget
    ? STATUSES_REQUIRING_REASON.has(selectedTarget)
    : false;

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTarget) return;

    if (requiresReason && reason.trim().length < 3) {
      setError("A reason (minimum 3 characters) is required for this transition.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const res = await adminUpdateOrderStatusAction(
      orderId,
      selectedTarget,
      reason.trim() || undefined
    );

    setSubmitting(false);

    if (!res.success) {
      setError(res.error || "Failed to update order status.");
      return;
    }

    toast(res.message || "Order status updated", "success");
    setSelectedTarget(null);
    setReason("");
    router.refresh();
  };

  if (allowedTargets.length === 0) {
    return (
      <p className="text-xs text-slate-500">
        No further administrative status transitions are available for{" "}
        <strong>{ORDER_STATUS_META[currentStatus].label}</strong> orders.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2.5">
        {allowedTargets.map((target) => {
          const isNegative = target === "REJECTED" || target === "RETURN_REJECTED";
          return (
            <Button
              key={target}
              type="button"
              variant={isNegative ? "danger" : "primary"}
              onClick={() => {
                setSelectedTarget(target);
                setReason("");
                setError(null);
              }}
            >
              {ACTION_LABELS[target] || `Set ${ORDER_STATUS_META[target].label}`}
            </Button>
          );
        })}
      </div>

      <Modal
        open={selectedTarget !== null}
        onClose={() => setSelectedTarget(null)}
        title={
          selectedTarget
            ? `${ACTION_LABELS[selectedTarget] || selectedTarget} (${orderNumber})`
            : ""
        }
        description={
          selectedTarget === "DELIVERED"
            ? "Confirming delivery marks Cash on Delivery as settled and records a SALE entry in the revenue ledger."
            : selectedTarget === "RETURNED"
              ? "Approving this return restores item stock and records a negative REFUND entry in the revenue ledger."
              : selectedTarget === "REJECTED"
                ? "Rejecting this order restores reserved inventory immediately."
                : "Confirm this order status transition. The customer's timeline will be updated."
        }
      >
        <form onSubmit={handleConfirm} className="space-y-4">
          <div>
            <label
              htmlFor="admin-transition-reason"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
            >
              {requiresReason ? "Reason (Required)" : "Internal / Customer Note (Optional)"}
            </label>
            <textarea
              id="admin-transition-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                requiresReason
                  ? "Enter reason for this status change..."
                  : "Optional dispatch or courier note..."
              }
              className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm focus:border-slate-900 focus:bg-white focus:outline-none"
            />
            {error && (
              <p role="alert" className="mt-1 text-xs text-rose-600">
                {error}
              </p>
            )}
          </div>

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setSelectedTarget(null)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant={
                selectedTarget === "REJECTED" ||
                selectedTarget === "RETURN_REJECTED"
                  ? "danger"
                  : "primary"
              }
              loading={submitting}
            >
              Confirm Update
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
