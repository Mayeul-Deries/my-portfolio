"use server";

import { redirect } from "next/navigation";
import { requireAdmin, revalidateSite } from "@/lib/admin";
import { db } from "@/lib/db";
import { fieldErrors, parseProfile } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseProfile(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const { error } = await db
    .from("profile")
    .update(parsed.data)
    .eq("id", 1);
  if (error) return { message: `Enregistrement impossible : ${error.message}` };

  revalidateSite();
  redirect("/admin/profile?saved=1");
}
