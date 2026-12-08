"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, ArrowRight } from "lucide-react";
import {
  registerSchema,
  type RegisterInput,
} from "@/lib/validations/auth.schema";
import {
  loginWithCredentialsAction,
  registerUserAction,
} from "@/actions/auth.actions";
import {
  getAuthErrorMessage,
  GoogleSignInButton,
} from "@/components/auth/GoogleSignInButton";
import { Button } from "@/components/ui/Button";

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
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

  const form = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: RegisterInput) => {
    setServerError(null);
    const res = await registerUserAction(values);

    if (!res.success) {
      if (res.fieldErrors) {
        for (const [field, messages] of Object.entries(res.fieldErrors)) {
          if (field in values && messages[0]) {
            form.setError(field as keyof RegisterInput, { message: messages[0] });
          }
        }
      }
      setServerError(res.error || "Could not create account.");
      return;
    }

    // Automatically sign in after registration
    const signInRes = await loginWithCredentialsAction({
      email: values.email,
      password: values.password,
    });

    if (!signInRes.success) {
      router.push("/login");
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
          Join VALEN &amp; CO.
        </span>
        <h1 className="mt-1.5 font-serif text-3xl text-stone-900">
          Create your account
        </h1>
        <p className="mt-2 text-sm text-stone-500">
          Save your bag across devices and track every Cash on Delivery order.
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
            htmlFor="reg-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
          >
            Full Name
          </label>
          <input
            id="reg-name"
            type="text"
            autoComplete="name"
            aria-invalid={Boolean(form.formState.errors.name)}
            aria-describedby={form.formState.errors.name ? "reg-name-error" : undefined}
            {...form.register("name")}
            placeholder="Alex Mercer"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
          {form.formState.errors.name && (
            <p id="reg-name-error" role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
          >
            Email Address
          </label>
          <input
            id="reg-email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(form.formState.errors.email)}
            aria-describedby={
              form.formState.errors.email ? "reg-email-error" : undefined
            }
            {...form.register("email")}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
          {form.formState.errors.email && (
            <p id="reg-email-error" role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-password"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
          >
            Password
          </label>
          <input
            id="reg-password"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(form.formState.errors.password)}
            aria-describedby={
              form.formState.errors.password ? "reg-password-error" : undefined
            }
            {...form.register("password")}
            placeholder="Min 8 chars, upper, lower & number"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
          {form.formState.errors.password && (
            <p
              id="reg-password-error"
              role="alert"
              className="mt-1 text-xs text-rose-600"
            >
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-confirm"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-stone-700"
          >
            Confirm Password
          </label>
          <input
            id="reg-confirm"
            type="password"
            autoComplete="new-password"
            aria-invalid={Boolean(form.formState.errors.confirmPassword)}
            aria-describedby={
              form.formState.errors.confirmPassword ? "reg-confirm-error" : undefined
            }
            {...form.register("confirmPassword")}
            placeholder="Repeat password"
            className="w-full rounded-xl border border-stone-300 bg-stone-50 px-4 py-2.5 text-sm text-stone-900 focus:border-stone-900 focus:bg-white focus:outline-none"
          />
          {form.formState.errors.confirmPassword && (
            <p id="reg-confirm-error" role="alert" className="mt-1 text-xs text-rose-600">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          loading={form.formState.isSubmitting}
          className="mt-2 w-full py-3"
        >
          Create Account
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
        Already have an account?{" "}
        <Link
          href={
            callbackUrl !== "/"
              ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}`
              : "/login"
          }
          className="font-semibold text-stone-900 underline decoration-amber-700 underline-offset-4 hover:text-amber-800"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
