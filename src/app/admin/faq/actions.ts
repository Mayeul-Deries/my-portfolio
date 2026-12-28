"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, moveRow, saved, saveRow, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseFaq } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveFaq(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseFaq(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const rowId = id ?? crypto.randomUUID();
  const error = await saveRow("faqs", id, { ...parsed.data, ...(!id && { id: rowId }), published: fd.get("published") === "on" });
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  saved("faqs", rowId);
}

export async function toggleFaq(id: string, published: boolean) {
  await togglePublishedRow("faqs", id, published);
}

export async function moveFaq(id: string, dir: -1 | 1) {
  await moveRow("faqs", id, dir);
}

export async function deleteFaq(id: string) {
  await deleteRow("faqs", id);
}
