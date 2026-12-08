import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcrypt";
import mongoose from "mongoose";
import { authConfig } from "@/lib/auth.config";
import { connectDB } from "@/lib/db";
import { User } from "@/models/User";
import { loginSchema } from "@/lib/validations/auth.schema";
import type { UserRole } from "@/types";

class OAuthOnlyAccountError extends CredentialsSignin {
  code = "oauth_account";
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function normalizeBcryptHash(hash: string): string {
  return hash.startsWith("$2y$") ? `$2b$${hash.slice(4)}` : hash;
}

async function findUserByEmail(email: string, includePassword = false) {
  const normalized = email.trim().toLowerCase();
  const exactQuery = User.findOne({ email: normalized });
  if (includePassword) exactQuery.select("+password");
  const exact = await exactQuery;
  if (exact) return exact;

  const caseInsensitiveQuery = User.findOne({
    email: { $regex: new RegExp(`^${escapeRegex(normalized)}$`, "i") },
  });
  if (includePassword) caseInsensitiveQuery.select("+password");
  return caseInsensitiveQuery;
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    ...authConfig.providers,
    Credentials({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          return null;
        }

        const { email, password } = parsed.data;
        await connectDB();

        const user = await findUserByEmail(email, true);
        if (!user) {
          return null;
        }

        if (!user.password) {
          if (user.provider === "google") {
            throw new OAuthOnlyAccountError();
          }
          return null;
        }

        const isValid = await bcrypt.compare(
          password,
          normalizeBcryptHash(user.password)
        );
        if (!isValid) {
          return null;
        }

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          image: user.image ?? undefined,
          role: user.role,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        if (!user.email) {
          return false;
        }
        await connectDB();
        const email = user.email.trim().toLowerCase();
        let dbUser = await findUserByEmail(email);

        if (!dbUser) {
          const fallbackName = (user.name || email.split("@")[0] || "Customer")
            .trim()
            .slice(0, 100);
          dbUser = await User.create({
            name: fallbackName,
            email,
            image: user.image ?? null,
            role: "USER", // Never allow self-assigned ADMIN
            provider: "google",
          });
        } else if (!dbUser.image && user.image) {
          dbUser.image = user.image;
          await dbUser.save();
        }

        user.id = dbUser._id.toString();
        user.role = dbUser.role;
        user.name = dbUser.name;
        user.email = dbUser.email;
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && user?.email) {
        await connectDB();
        const dbUser = await findUserByEmail(user.email);
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role;
          token.name = dbUser.name;
          token.email = dbUser.email;
          return token;
        }
      }

      if (user) {
        token.id = user.id;
        token.role = (user.role as UserRole) || "USER";
      } else if (
        token.email &&
        (!token.id || !mongoose.Types.ObjectId.isValid(String(token.id)))
      ) {
        await connectDB();
        const dbUser = await findUserByEmail(String(token.email));
        if (dbUser) {
          token.id = dbUser._id.toString();
          token.role = dbUser.role;
        }
      }

      return token;
    },
  },
});
