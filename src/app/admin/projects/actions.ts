"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, done, moveRow, saveRow, togglePublishedRow } from "@/lib/admin-crud";
import { db } from "@/lib/db";
import { fieldErrors, parseProject, type FieldErrors } from "@/lib/schemas";

export type FormState = { errors?: FieldErrors; message?: string } | undefined;

const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

// id null = create. Bound on the server page, so the client only sends the form fields.
export async function saveProject(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseProject(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const image = fd.get("image");
  const hasImage = image instanceof File && image.size > 0;
  if (hasImage && !IMAGE_TYPES[image.type]) return { errors: { image: ["PNG, JPEG ou WebP uniquement."] } };
  if (hasImage && image.size > MAX_IMAGE_BYTES) return { errors: { image: ["4 Mo maximum."] } };

  const rowId = id ?? crypto.randomUUID();
  let oldImage: string | null = null;
  if (id) {
    const { data, error } = await db.from("projects").select("image_path").eq("id", id).single();
    if (error) return { message: "Projet introuvable." };
    oldImage = data.image_path;
  }

  let image_path = oldImage;
  if (hasImage) {
    // shortcut: same path on replace, so the Storage CDN may serve the old image for up to an hour; version the name when phase 2 displays images.
    image_path = `projects/${rowId}.${IMAGE_TYPES[image.type]}`;
    const { error } = await db.storage.from("media").upload(image_path, image, { upsert: true, contentType: image.type });
    if (error) return { message: `Envoi de l’image impossible : ${error.message}` };
  }

  const error = await saveRow("projects", id, { ...(!id && { id: rowId }), ...parsed.data, image_path });
  if (error) return { message: `Enregistrement impossible : ${error.message}` };

  // A new extension means a new path: drop the old file.
  if (oldImage && oldImage !== image_path) await db.storage.from("media").remove([oldImage]);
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
