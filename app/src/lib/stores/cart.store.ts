import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  ownerId: string | null;
  hasHydrated: boolean;
  isDrawerOpen: boolean;
  isSyncing: boolean;
  setHasHydrated: (hydrated: boolean) => void;
  setIsSyncing: (syncing: boolean) => void;
  setOwnerId: (ownerId: string | null) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: Omit<CartItemDTO, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variant?: string) => void;
  increaseQty: (productId: string, variant?: string) => void;
  decreaseQty: (productId: string, variant?: string) => void;
  clearCart: () => void;
}

function sameCartItem(a: CartItemDTO, productId: string, variant?: string): boolean {
  return (
    a.productId === productId &&
    (a.variant || "").trim().toLowerCase() === (variant || "").trim().toLowerCase()
  );
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      ownerId: null,
      hasHydrated: false,
      isDrawerOpen: false,
      isSyncing: false,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setIsSyncing: (syncing) => set({ isSyncing: syncing }),
      setOwnerId: (ownerId) => set({ ownerId }),
      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      setItems: (items) => set({ items }),

      addItem: (newItem, quantity = 1) => {
        if (newItem.stock <= 0) return;
        const qtyToAdd = Math.max(1, Math.floor(quantity));
        const variant = (newItem.variant || "").trim();
        const current = get().items;
        const existingIndex = current.findIndex((i) =>
          sameCartItem(i, newItem.productId, variant)
        );

        if (existingIndex >= 0) {
          const updated = [...current];
          const existing = updated[existingIndex];
          const maxAllowed = Math.min(newItem.stock, 99);
          updated[existingIndex] = {
            ...existing,
            stock: newItem.stock,
            price: newItem.price,
            quantity: Math.min(existing.quantity + qtyToAdd, maxAllowed),
          };
          set({ items: updated });
        } else {
          const maxAllowed = Math.min(newItem.stock, 99);
          set({
            items: [
              ...current,
              {
                ...newItem,
                variant,
                quantity: Math.min(qtyToAdd, maxAllowed),
              },
            ],
          });
        }
      },

      removeItem: (productId, variant = "") => {
        set({
          items: get().items.filter((i) => !sameCartItem(i, productId, variant)),
        });
      },

      increaseQty: (productId, variant = "") => {
        set({
          items: get().items.map((item) => {
            if (!sameCartItem(item, productId, variant)) return item;
            const maxAllowed = Math.min(item.stock, 99);
            return {
              ...item,
              quantity: Math.min(item.quantity + 1, maxAllowed),
            };
          }),
        });
      },

      decreaseQty: (productId, variant = "") => {
        const next: CartItemDTO[] = [];
        for (const item of get().items) {
          if (!sameCartItem(item, productId, variant)) {
            next.push(item);
          } else if (item.quantity > 1) {
            next.push({ ...item, quantity: item.quantity - 1 });
          }
        }
        set({ items: next });
      },

      clearCart: () => set({ items: [], ownerId: null }),
    }),
    {
      name: "valen-cart-storage",
      partialize: (state) => ({ items: state.items, ownerId: state.ownerId }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
