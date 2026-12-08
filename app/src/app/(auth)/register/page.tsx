import { Suspense } from "react";
import { isGoogleAuthEnabled } from "@/lib/auth.config";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Create Account",
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-3xl bg-stone-200" />}>
      <RegisterForm googleEnabled={isGoogleAuthEnabled()} />
    </Suspense>
  );
}
