"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, revalidateSite } from "@/lib/admin";
import { db } from "@/lib/db";

export async function setAvailability(available: boolean) {
  await requireAdmin();
  const { error } = await db
    .from("profile")
    .update({ availability_status: available ? "available" : "unavailable" })
    .eq("id", 1);
  if (error) return `Changement impossible : ${error.message}`;
  revalidateSite();
  revalidatePath("/admin", "layout");
}
