"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { deleteRow, markLead } from "@/lib/admin-crud";

// Deletion and read state only (GDPR): leads are written by the public contact form, never edited here.
export async function deleteLead(id: string) {
  await deleteRow("leads", id);
}

export async function markRead(id: string) {
  await requireAdmin();
  try {
    await markLead(id, true);
  } catch (error) {
    // Before 0003 there is no read_at column: reading a lead must still work.
    console.error(error);
    return;
  }
  revalidatePath("/admin", "layout");
}

export async function markUnread(id: string) {
  await markLead(id, false);
  revalidatePath("/admin", "layout");
  // Back to the inbox: staying on the page would mark it read again.
  redirect("/admin/leads");
}
