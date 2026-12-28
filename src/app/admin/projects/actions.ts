"use server";

import { requireAdmin } from "@/lib/admin";
import {
  deleteRow,
  metricLines,
  moveRow,
  saved,
  saveRowWithImage,
  setFeaturedProject,
  togglePublishedRow,
} from "@/lib/admin-crud";
import { fieldErrors, parseProject, type FieldErrors } from "@/lib/schemas";

export type FormState = { errors?: FieldErrors; message?: string } | undefined;

// id null = create. Bound on the server page, so the client only sends the form fields.
export async function saveProject(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const metrics = metricLines(fd);
  const parsed = parseProject(fd);
  if (!parsed.success || metrics.error) {
    const errors = parsed.success ? {} : fieldErrors(parsed.error);
    if (metrics.error) errors.metrics = [metrics.error];
    return { errors };
  }

  const values = { ...parsed.data, published: fd.get("published") === "on" };
  const { imageError, error, id: rowId } = await saveRowWithImage("projects", "image_path", id, values, fd);
  if (imageError) return { errors: { image: [imageError] } };
  // 23505 = unique violation: the slug is the only unique column a form can set.
  if (error?.code === "23505") return { errors: { slug: ["Ce slug est déjà utilisé."] } };
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  saved("projects", rowId!);
}

export async function togglePublished(id: string, published: boolean) {
  await togglePublishedRow("projects", id, published);
}

export async function moveProject(id: string, dir: -1 | 1) {
  await moveRow("projects", id, dir);
}

export async function featureProject(id: string, featured: boolean) {
  await setFeaturedProject(id, featured);
}

export async function deleteProject(id: string) {
  await deleteRow("projects", id, "image_path");
}
