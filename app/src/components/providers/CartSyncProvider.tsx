"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";

export function CartSyncProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const inFlightRef = useRef(false);
  const syncedSessionRef = useRef<string | null>(null);

  useEffect(() => {
    if (status === "unauthenticated") {
      syncedSessionRef.current = null;
      return;
    }

    if (!hasHydrated || status !== "authenticated" || !session?.user?.id) {
      return;
    }

    const userId = session.user.id;
    if (syncedSessionRef.current === userId || inFlightRef.current) {
      return;
    }
    inFlightRef.current = true;

    const syncCart = async () => {
      try {
        const store = useCartStore.getState();
        store.setIsSyncing(true);

        if (store.ownerId === null && store.items.length > 0) {
          // Guest added items before signing in: merge with DB cart once
          const res = await fetch("/api/cart", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              mode: "merge",
              items: store.items.map((i) => ({
                productId: i.productId,
                variant: i.variant || "",
                quantity: i.quantity,
              })),
            }),
          });
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.items)) {
              useCartStore.getState().setItems(data.items);
            }
            useCartStore.getState().setOwnerId(userId);
            syncedSessionRef.current = userId;
          }
        } else {
          // Already owned by this user (new tab/reload) or switching users: load authoritative DB cart
          const res = await fetch("/api/cart");
          if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.items)) {
              useCartStore.getState().setItems(data.items);
            }
            useCartStore.getState().setOwnerId(userId);
            syncedSessionRef.current = userId;
          }
        }
      } catch (error) {
        console.error("Cart synchronization failed:", error);
      } finally {
        useCartStore.getState().setIsSyncing(false);
        inFlightRef.current = false;
      }
    };

    void syncCart();
  }, [hasHydrated, status, session?.user?.id]);

  return <>{children}</>;
}
