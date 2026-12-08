"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight } from "lucide-react";
import { loginSchema, type LoginInput } from "@/lib/validations/auth.schema";
import { loginWithCredentialsAction } from "@/actions/auth.actions";
import {
  getAuthErrorMessage,
  GoogleSignInButton,
} from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";

export function LoginForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { update } = useSession();

  const rawCallback = searchParams.get("callbackUrl") || "/";
  const callbackUrl =
    rawCallback.startsWith("/") && !rawCallback.startsWith("//")
      ? rawCallback
      : "/";

  const urlError = getAuthErrorMessage(searchParams.get("error"));
  const [serverError, setServerError] = useState<string | null>(urlError);

  const form = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginInput) => {
    setServerError(null);
    const res = await loginWithCredentialsAction(values);

    if (!res.success) {
      setServerError(res.error || "Invalid email or password.");
      return;
    }

    await update();
    router.push(callbackUrl);
    router.refresh();
  };

  return (
    <div className="rounded-3xl border border-stone-200 bg-white p-7 shadow-sm sm:p-9">
      <div className="mb-7">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-700">
          Welcome Back
        </span>
        <h1 className="mt-1.5 font-serif text-3xl text-stone-900">
          Sign in to your account
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Access your orders, saved cart, and Cash on Delivery checkout.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="mb-5 flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{serverError}</span>
        </div>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
          >
            Email Address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(form.formState.errors.email)}
            aria-describedby={
              form.formState.errors.email ? "login-email-error" : undefined
            }
            {...form.register("email")}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
          {form.formState.errors.email && (
            <p id="login-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
          >
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            aria-invalid={Boolean(form.formState.errors.password)}
            aria-describedby={
              form.formState.errors.password ? "login-password-error" : undefined
            }
            {...form.register("password")}
            placeholder="••••••••"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
          {form.formState.errors.password && (
            <p
              id="login-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          loading={form.formState.isSubmitting}
          className="mt-2 w-full py-3"
        >
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-stone-200" />
        <span className="text-xs font-medium uppercase tracking-wider text-stone-400">
          Or
        </span>
        <div className="h-px flex-1 bg-stone-200" />
      </div>

      <GoogleSignInButton
        googleEnabled={googleEnabled}
        callbackUrl={callbackUrl}
        onError={setServerError}
      />

      <p className="mt-6 text-center text-sm text-stone-600">
        New to VALEN &amp; CO.?{" "}
        <Link
          href={
            callbackUrl !== "/"
              ? `/register?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/register"
          }
          className="font-semibold text-stone-900 underline decoration-amber-700 underline-offset-4 hover:text-amber-800"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
