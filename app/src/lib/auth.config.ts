import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import type { UserRole } from "@/types";

function readEnv(key: string): string {
  return process.env[key]?.trim() || "";
}

function isPlaceholder(value: string): boolean {
  const lower = value.toLowerCase();
  return (
    !lower ||
    lower.startsWith("your-") ||
    lower.startsWith("replace-") ||
    lower === "changeme"
  );
}

export function getGoogleOAuthCredentials(): {
  clientId: string;
  clientSecret: string;
} | null {
  const clientId = readEnv("AUTH_GOOGLE_ID") || readEnv("GOOGLE_CLIENT_ID");
  const clientSecret =
    readEnv("AUTH_GOOGLE_SECRET") || readEnv("GOOGLE_CLIENT_SECRET");

  if (isPlaceholder(clientId) || isPlaceholder(clientSecret)) {
    return null;
  }

  return { clientId, clientSecret };
}

export function isGoogleAuthEnabled(): boolean {
  return getGoogleOAuthCredentials() !== null;
}

const googleCreds = getGoogleOAuthCredentials();

export const authConfig: NextAuthConfig = {
  trustHost: true,
  pages: {
    signIn: "/login",
    error: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  providers: googleCreds
    ? [
        Google({
          clientId: googleCreds.clientId,
          clientSecret: googleCreds.clientSecret,
          authorization: {
            params: {
              prompt: "select_account",
            },
          },
        }),
      ]
    : [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user.role as UserRole) || "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = (token.id as string) || "";
        session.user.role = (token.role as UserRole) || "USER";
      }
      return session;
    },
  },
};
