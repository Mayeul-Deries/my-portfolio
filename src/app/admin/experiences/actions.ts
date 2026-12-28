"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, saved, togglePublishedRow } from "@/lib/admin-crud";
import { db } from "@/lib/db";
import { fieldErrors, parseExperience } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

// id null = create (hidden by default, like projects). No saveRow: experiences have no sort order.
export async function saveExperience(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseExperience(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const rowId = id ?? crypto.randomUUID();
  const values = { ...parsed.data, published: fd.get("published") === "on", updated_at: new Date().toISOString() };
  const { error } = id
    ? await db.from("experiences").update(values).eq("id", id)
    : await db.from("experiences").insert({ ...values, id: rowId });
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  saved("experiences", rowId);
}

export async function toggleExperience(id: string, published: boolean) {
  await togglePublishedRow("experiences", id, published);
}

export async function deleteExperience(id: string) {
  await deleteRow("experiences", id);
}
