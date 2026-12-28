"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, joinRows, moveRow, saved, saveRow, setFeaturedService, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseService } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveService(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  joinRows(fd, "deliverables_fr");
  joinRows(fd, "deliverables_en");
  const parsed = parseService(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const rowId = id ?? crypto.randomUUID();
  const error = await saveRow("services", id, {
    ...parsed.data,
    ...(!id && { id: rowId }),
    published: fd.get("published") === "on",
    price_unit: fd.get("price_unit") === "day" ? "day" : "project",
  });
  if (error?.code === "23505") return { errors: { slug: ["Ce slug est déjà utilisé."] } };
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  // Separate write: the previously featured offer has to be unset first.
  await setFeaturedService(rowId, fd.get("featured") === "on");
  saved("services", rowId);
}

export async function toggleService(id: string, published: boolean) {
  await togglePublishedRow("services", id, published);
}

export async function moveService(id: string, dir: -1 | 1) {
  await moveRow("services", id, dir);
}

export async function featureService(id: string, featured: boolean) {
  await setFeaturedService(id, featured);
}

export async function deleteService(id: string) {
  await deleteRow("services", id);
}
