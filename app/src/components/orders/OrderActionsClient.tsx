"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, XCircle } from "lucide-react";
import { canUserTransition, RETURN_WINDOW_DAYS } from "@/lib/order-status";
import { userUpdateOrderStatusAction } from "@/actions/order.actions";
import { useToast } from "@/components/providers/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import type { OrderStatus } from "@/types";

interface OrderActionsClientProps {
  orderId: string;
  currentStatus: OrderStatus;
  deliveredAt?: string | null;
}

export function OrderActionsClient({
  orderId,
  currentStatus,
  deliveredAt,
}: OrderActionsClientProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [modalTarget, setModalTarget] = useState<"CANCELLED" | "RETURN_REQUESTED" | null>(
    null
  );
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancelCheck = canUserTransition(currentStatus, "CANCELLED", deliveredAt);
  const returnCheck = canUserTransition(
    currentStatus,
    "RETURN_REQUESTED",
    deliveredAt
  );

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTarget) return;

    if (reason.trim().length < 3) {
      setError("Please enter a reason (at least 3 characters).");
      return;
    }

    setSubmitting(true);
    setError(null);
    const res = await userUpdateOrderStatusAction(
      orderId,
      modalTarget,
      reason.trim()
    );
    setSubmitting(false);

    if (!res.success) {
      setError(res.error || "Could not update order.");
      return;
    }

    toast(res.message || "Order updated.", "success");
    setModalTarget(null);
    setReason("");
    router.refresh();
  };

  if (!cancelCheck.allowed && !returnCheck.allowed) {
    if (currentStatus === "DELIVERED" && returnCheck.reason) {
      return (
        <p className="text-xs text-stone-500">
          {returnCheck.reason} ({RETURN_WINDOW_DAYS}-day return window).
        </p>
      );
    }
    return null;
  }

  return (
    <div className="flex flex-wrap gap-3">
      {cancelCheck.allowed && (
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setModalTarget("CANCELLED");
            setReason("");
            setError(null);
          }}
          className="border-rose-200 text-rose-700 hover:bg-rose-50"
        >
          <XCircle className="h-4 w-4" />
          Cancel Order
        </Button>
      )}

      {returnCheck.allowed && (
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setModalTarget("RETURN_REQUESTED");
            setReason("");
            setError(null);
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Request Return
        </Button>
      )}

      <Modal
        open={modalTarget !== null}
        onClose={() => setModalTarget(null)}
        title={
          modalTarget === "CANCELLED" ? "Cancel Order" : "Request a Return"
        }
        description={
          modalTarget === "CANCELLED"
            ? "Stock will be restored automatically upon cancellation. Please tell us why you are cancelling."
            : "Returns are reviewed by our team within 24 hours. Please explain the reason for your return request."
        }
      >
        <form onSubmit={handleConfirm} className="space-y-4">
          <div>
            <label
              htmlFor="order-action-reason"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
            >
              Reason (required)
            </label>
            <textarea
              id="order-action-reason"
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={
                modalTarget === "CANCELLED"
                  ? "Changed delivery address / ordered by mistake..."
                  : "Size doesn't fit / item arrived damaged..."
              }
              className="w-full rounded-xl border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-sm focus:border-stone-900 focus:bg-white focus:outline-none"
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
              onClick={() => setModalTarget(null)}
            >
              Keep Order
            </Button>
            <Button
              type="submit"
              variant={modalTarget === "CANCELLED" ? "danger" : "primary"}
              loading={submitting}
            >
              Confirm {modalTarget === "CANCELLED" ? "Cancellation" : "Return"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
