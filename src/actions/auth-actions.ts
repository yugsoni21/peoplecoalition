"use server";

import { signIn, signOut } from "@/auth";
import { redirect } from "next/navigation";

export type AuthState = { ok: boolean; message: string };

export async function adminLogin(
  _prev: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const callbackUrl = String(formData.get("callbackUrl") || "/admin");

  if (!email || !password) {
    return { ok: false, message: "Email and password are required." };
  }

  try {
    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });
    if (result?.error) {
      return { ok: false, message: "Invalid email or password." };
    }
  } catch (error) {
    // NextAuth can throw for auth failures depending on runtime.
    console.error("adminLogin error:", error);
    return { ok: false, message: "Invalid email or password." };
  }

  redirect(callbackUrl);
}

export async function adminLogout() {
  await signOut({ redirectTo: "/" });
}
