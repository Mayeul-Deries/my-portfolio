"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, done, togglePublishedRow } from "@/lib/admin-crud";
import { db } from "@/lib/db";
import { fieldErrors, parseExperience } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

// id null = create (hidden by default, like projects).
export async function saveExperience(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseExperience(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { error } = id
    ? await db.from("experiences").update(parsed.data).eq("id", id)
    : await db.from("experiences").insert({ ...parsed.data, published: false });
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  done("experiences");
}

export async function toggleExperience(id: string, published: boolean) {
  await togglePublishedRow("experiences", id, published);
}

export async function deleteExperience(id: string) {
  await deleteRow("experiences", id);
}
