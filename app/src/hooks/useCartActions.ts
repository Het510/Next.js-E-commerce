"use client";

import { useCallback } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import type { CartItemDTO } from "@/types";

export const SYNCED_USER_STORAGE_KEY = "valen-synced-user-id";

export function useCartActions() {
  const { status } = useSession();
  const isAuthenticated = status === "authenticated";

  const persistToServer = useCallback(async (items: CartItemDTO[]) => {
    try {
      useCartStore.getState().setIsSyncing(true);
      const res = await fetch("/api/cart", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: "replace",
          items: items.map((item) => ({
            productId: item.productId,
            variant: item.variant || "",
            quantity: item.quantity,
          })),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.items)) {
          useCartStore.getState().setItems(data.items);
        }
      }
    } catch (error) {
      console.error("Failed to sync cart to database:", error);
    } finally {
      useCartStore.getState().setIsSyncing(false);
    }
  }, []);

  const addItem = useCallback(
    async (item: Omit<CartItemDTO, "quantity">, quantity = 1) => {
      useCartStore.getState().addItem(item, quantity);
      if (isAuthenticated) {
        await persistToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated, persistToServer]
  );

  const removeItem = useCallback(
    async (productId: string, variant = "") => {
      useCartStore.getState().removeItem(productId, variant);
      if (isAuthenticated) {
        await persistToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated, persistToServer]
  );

  const increaseQty = useCallback(
    async (productId: string, variant = "") => {
      useCartStore.getState().increaseQty(productId, variant);
      if (isAuthenticated) {
        await persistToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated, persistToServer]
  );

  const decreaseQty = useCallback(
    async (productId: string, variant = "") => {
      useCartStore.getState().decreaseQty(productId, variant);
      if (isAuthenticated) {
        await persistToServer(useCartStore.getState().items);
      }
    },
    [isAuthenticated, persistToServer]
  );

  const clearCart = useCallback(
    async (syncServer = true) => {
      useCartStore.getState().clearCart();
      if (isAuthenticated && syncServer) {
        await persistToServer([]);
      }
    },
    [isAuthenticated, persistToServer]
  );

  return {
    addItem,
    removeItem,
    increaseQty,
    decreaseQty,
    clearCart,
  };
}
