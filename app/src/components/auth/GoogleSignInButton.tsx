"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

const AUTH_ERROR_MESSAGES: Record<string, string> = {
  CredentialsSignin: "Invalid email or password.",
  OAuthSignin: "Could not start Google Sign-In. Verify your Google OAuth credentials.",
  OAuthCallbackError:
    "Google Sign-In failed during callback. Verify your Authorized Redirect URI in Google Cloud Console.",
  OAuthCreateAccount: "Could not create an account using Google Sign-In.",
  OAuthAccountNotLinked:
    "This email is already associated with another sign-in method.",
  AccessDenied: "Access was denied during sign-in.",
  Configuration:
    "Authentication provider is misconfigured. Check your environment variables.",
  Default: "Authentication failed. Please try again.",
};

export function getAuthErrorMessage(errorCode: string | null): string | null {
  if (!errorCode) return null;
  return AUTH_ERROR_MESSAGES[errorCode] ?? AUTH_ERROR_MESSAGES.Default;
}

interface GoogleSignInButtonProps {
  googleEnabled: boolean;
  callbackUrl: string;
  onError: (message: string | null) => void;
}

export function GoogleSignInButton({
  googleEnabled,
  callbackUrl,
  onError,
}: GoogleSignInButtonProps) {
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!googleEnabled) return;
    onError(null);
    setGoogleLoading(true);
    try {
      await signIn("google", { callbackUrl });
    } catch {
      onError("Google sign-in could not be initiated.");
      setGoogleLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        disabled={!googleEnabled || googleLoading}
        onClick={handleGoogleSignIn}
        className="flex w-full items-center justify-center gap-2.5 rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
          />
        </svg>
        {googleLoading ? "Redirecting to Google..." : "Continue with Google"}
      </button>

      {!googleEnabled && (
        <p className="mt-2 text-center text-[11px] leading-relaxed text-stone-500">
          Google OAuth is disabled until{" "}
          <code className="rounded bg-stone-100 px-1 py-0.5 text-[10px]">
            AUTH_GOOGLE_ID
          </code>{" "}
          and{" "}
          <code className="rounded bg-stone-100 px-1 py-0.5 text-[10px]">
            AUTH_GOOGLE_SECRET
          </code>{" "}
          are configured in{" "}
          <code className="rounded bg-stone-100 px-1 py-0.5 text-[10px]">
            .env.local
          </code>
          .
        </p>
      )}
    </div>
  );
}
