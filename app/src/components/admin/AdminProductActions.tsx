"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Edit3, Power, Trash2 } from "lucide-react";
import {
  deleteProductAction,
  toggleProductActiveAction,
} from "@/actions/product.actions";
import { useToast } from "@/components/providers/ToastProvider";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";

interface AdminProductActionsProps {
  productId: string;
  productName: string;
  isActive: boolean;
}

export function AdminProductActions({
  productId,
  productName,
  isActive,
}: AdminProductActionsProps) {
  const router = useRouter();
  const { toast } = useToast();

  const [toggling, setToggling] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleToggleActive = async () => {
    setToggling(true);
    const res = await toggleProductActiveAction(productId, !isActive);
    setToggling(false);

    if (!res.success) {
      toast(res.error || "Could not update status", "error");
      return;
    }
    toast(res.message || "Status updated", "success");
    router.refresh();
  };

  const handleDelete = async () => {
    setDeleting(true);
    const res = await deleteProductAction(productId);
    setDeleting(false);

    if (!res.success) {
      toast(res.error || "Could not delete product", "error");
      return;
    }

    toast(res.message || "Product removed", "success");
    setConfirmOpen(false);
    router.refresh();
  };

  return (
    <div className="flex items-center justify-end gap-1.5">
      <button
        type="button"
        disabled={toggling}
        onClick={handleToggleActive}
        title={isActive ? "Deactivate product" : "Activate product"}
        aria-label={isActive ? "Deactivate product" : "Activate product"}
        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 disabled:opacity-40"
      >
        <Power className="h-4 w-4" />
      </button>

      <Link
        href={`/admin/products/${productId}/edit`}
        aria-label={`Edit ${productName}`}
        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
      >
        <Edit3 className="h-4 w-4" />
      </Link>

      <button
        type="button"
        onClick={() => setConfirmOpen(true)}
        aria-label={`Delete ${productName}`}
        className="rounded-lg border border-slate-200 p-1.5 text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
      >
        <Trash2 className="h-4 w-4" />
      </button>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Delete Product"
        description={`Are you sure you want to delete "${productName}"? If existing orders reference this product, it will be soft-deleted to preserve order history.`}
      >
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setConfirmOpen(false)}>
            Cancel
          </Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete}>
            Delete Product
          </Button>
        </div>
      </Modal>
    </div>
  );
}
