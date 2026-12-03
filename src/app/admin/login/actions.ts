"use server";

import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase-auth";

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const adminEmail = process.env.ADMIN_EMAIL?.toLowerCase();

  // Only the admin account may open a session; any other email gets the same generic error.
  if (!adminEmail || email !== adminEmail || !password) redirect("/admin/login?error=1");

  const { error } = await (await createAuthClient()).auth.signInWithPassword({ email, password });
  if (error) {
    console.error("signInWithPassword:", error.message);
    redirect("/admin/login?error=1");
  }
  redirect("/admin");
}
