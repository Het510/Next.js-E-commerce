"use server";

import bcrypt from "bcrypt";
import { AuthError, CredentialsSignin } from "next-auth";
import { connectDB } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { User } from "@/models/User";
import {
  loginSchema,
  registerSchema,
  type LoginInput,
  type RegisterInput,
} from "@/lib/validations/auth.schema";
import { formatZodErrors } from "@/lib/validations/format-errors";
import type { ActionResult } from "@/types";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function registerUserAction(
  input: RegisterInput
): Promise<ActionResult<{ email: string }>> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please fix the highlighted fields.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  try {
    await connectDB();

    const normalizedEmail = parsed.data.email.trim().toLowerCase();
    const existing = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegex(normalizedEmail)}$`, "i") },
    })
      .select("provider password")
      .lean();

    if (existing) {
      if (existing.provider === "google" && !existing.password) {
        return {
          success: false,
          error:
            "This email is already registered with Google Sign-In. Please click 'Continue with Google' to sign in.",
          fieldErrors: {
            email: ["Already registered with Google Sign-In."],
          },
        };
      }
      return {
        success: false,
        error: "An account with this email already exists. Please sign in instead.",
        fieldErrors: { email: ["Email is already registered."] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    await User.create({
      name: parsed.data.name,
      email: normalizedEmail,
      password: hashedPassword,
      role: "USER", // Hardcoded to USER; never read role from client input
      provider: "credentials",
    });

    return {
      success: true,
      message: "Account created successfully. Signing you in...",
      data: { email: normalizedEmail },
    };
  } catch (error) {
    console.error("registerUserAction error:", error);
    return {
      success: false,
      error: "Unable to create account right now. Please try again.",
    };
  }
}

export async function loginWithCredentialsAction(
  input: LoginInput
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: "Please enter a valid email address and password.",
      fieldErrors: formatZodErrors(parsed.error),
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email.trim().toLowerCase(),
      password: parsed.data.password,
      redirect: false,
    });

    return {
      success: true,
      message: "Signed in successfully.",
    };
  } catch (error) {
    if (error instanceof CredentialsSignin) {
      if (error.code === "oauth_account") {
        return {
          success: false,
          error:
            "This email is registered with Google Sign-In. Please click 'Continue with Google' to sign in.",
        };
      }
      return {
        success: false,
        error: "Invalid email or password.",
      };
    }
    if (error instanceof AuthError) {
      if (error.type === "CredentialsSignin") {
        return {
          success: false,
          error: "Invalid email or password.",
        };
      }
      if (error.type === "CallbackRouteError") {
        console.error("Credentials callback error:", error.cause ?? error);
        return {
          success: false,
          error: "Unable to verify credentials with the server. Please try again.",
        };
      }
      return {
        success: false,
        error: "Authentication failed. Please try again.",
      };
    }
    console.error("loginWithCredentialsAction error:", error);
    return {
      success: false,
      error: "Unable to sign in right now. Please try again.",
    };
  }
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirect: false });
}
