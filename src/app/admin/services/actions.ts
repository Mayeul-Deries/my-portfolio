"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, done, moveRow, saveRow, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseService } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveService(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseService(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const error = await saveRow("services", id, parsed.data);
  if (error?.code === "23505") return { errors: { slug: ["Ce slug est déjà utilisé."] } };
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  done("services");
}

export async function toggleService(id: string, published: boolean) {
  await togglePublishedRow("services", id, published);
}

export async function moveService(id: string, dir: -1 | 1) {
  await moveRow("services", id, dir);
}

export async function deleteService(id: string) {
  await deleteRow("services", id);
}
