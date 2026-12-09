"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, done, moveRow, saveRow, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseFaq } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveFaq(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseFaq(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const error = await saveRow("faqs", id, parsed.data);
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  done("faqs");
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
