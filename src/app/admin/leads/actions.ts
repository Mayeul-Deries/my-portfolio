"use server";

import { deleteRow } from "@/lib/admin-crud";

// Deletion only (GDPR): leads are written by the public contact form, never edited here.
export async function deleteLead(id: string) {
  await deleteRow("leads", id);
}
