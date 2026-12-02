"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createAuthClient } from "@/lib/supabase-auth";

export async function sendMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim();
  // Next rejects Server Action requests whose Origin does not match the host, so it is always set here.
  const origin = (await headers()).get("origin");
  if (email) {
    const { error } = await (await createAuthClient()).auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false, emailRedirectTo: `${origin}/admin/auth/callback` },
    });
    // Server log only: the visitor always gets the same answer, known email or not.
    if (error) console.error("signInWithOtp:", error.message);
  }
  redirect("/admin/login?sent=1");
}
