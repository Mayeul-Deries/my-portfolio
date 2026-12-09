"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, done, moveRow, saveRowWithImage, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseProject, type FieldErrors } from "@/lib/schemas";

export type FormState = { errors?: FieldErrors; message?: string } | undefined;

// id null = create. Bound on the server page, so the client only sends the form fields.
export async function saveProject(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseProject(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const { imageError, error } = await saveRowWithImage("projects", "image_path", id, parsed.data, fd);
  if (imageError) return { errors: { image: [imageError] } };
  // 23505 = unique violation: the slug is the only unique column a form can set.
  if (error?.code === "23505") return { errors: { slug: ["Ce slug est déjà utilisé."] } };
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  done("projects");
}

export async function togglePublished(id: string, published: boolean) {
  await togglePublishedRow("projects", id, published);
}

export async function moveProject(id: string, dir: -1 | 1) {
  await moveRow("projects", id, dir);
}

export async function deleteProject(id: string) {
  await deleteRow("projects", id, "image_path");
}
