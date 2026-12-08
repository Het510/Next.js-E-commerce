"use client";

import { SessionProvider as NextAuthSessionProvider } from "next-auth/react";
import { CartSyncProvider } from "@/components/providers/CartSyncProvider";
import { ToastProvider } from "@/components/providers/ToastProvider";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <NextAuthSessionProvider>
      <CartSyncProvider>
        <ToastProvider>{children}</ToastProvider>
      </CartSyncProvider>
    </NextAuthSessionProvider>
  );
}
