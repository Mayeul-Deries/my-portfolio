"use server";

import { redirect, RedirectType } from "next/navigation";
import { requireAdmin, revalidateSite } from "@/lib/admin";
import { db } from "@/lib/db";
import { fieldErrors, parseLegal } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveLegal(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseLegal(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  // Only the legal columns of the profile row (added by 0003_admin_v2.sql).
  const { error } = await db
    .from("profile")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", 1);
  if (error) return { message: `Enregistrement impossible : ${error.message}` };

  revalidateSite();
  redirect(`/admin/legal?saved=${Date.now()}`, RedirectType.replace);
}
