import { Suspense } from "react";
import { isGoogleAuthEnabled } from "@/lib/auth.config";
import { LoginForm } from "@/components/auth/LoginForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Sign In",
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-stone-200" />}>
      <LoginForm googleEnabled={isGoogleAuthEnabled()} />
    </Suspense>
  );
}
