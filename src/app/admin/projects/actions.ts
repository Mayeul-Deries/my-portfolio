"use server";

import { redirect } from "next/navigation";
import { requireAdmin, revalidateSite } from "@/lib/admin";
import { db } from "@/lib/db";
import { fieldErrors, parseProject, type FieldErrors } from "@/lib/schemas";

export type FormState = { errors?: FieldErrors; message?: string } | undefined;

const IMAGE_TYPES: Record<string, string> = { "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp" };
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const done = () => {
  revalidateSite();
  redirect("/admin/projects?saved=1");
};

const fail = (what: string, error: { message: string } | null) => {
  if (error) throw new Error(`${what}: ${error.message}`);
};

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

  if (id) {
    const { error } = await db.from("projects").update({ ...parsed.data, image_path }).eq("id", id);
    if (error) return { message: `Enregistrement impossible : ${error.message}` };
  } else {
    const { data: last } = await db.from("projects").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle();
    const { error } = await db
      .from("projects")
      .insert({ id: rowId, ...parsed.data, image_path, sort_order: (last?.sort_order ?? 0) + 1, published: false });
    if (error) return { message: `Enregistrement impossible : ${error.message}` };
  }

  // A new extension means a new path: drop the old file.
  if (oldImage && oldImage !== image_path) await db.storage.from("media").remove([oldImage]);
  done();
}

export async function togglePublished(id: string, published: boolean) {
  await requireAdmin();
  const { error } = await db.from("projects").update({ published: !published }).eq("id", id);
  fail("togglePublished", error);
  done();
}

// Swaps sort_order with the neighbour in the given direction.
export async function moveProject(id: string, dir: -1 | 1) {
  await requireAdmin();
  const { data, error } = await db.from("projects").select("id, sort_order").order("sort_order");
  fail("moveProject", error);
  const i = data!.findIndex((p) => p.id === id);
  const other = data![i + dir];
  if (i >= 0 && other) {
    const a = await db.from("projects").update({ sort_order: other.sort_order }).eq("id", id);
    fail("moveProject", a.error);
    const b = await db.from("projects").update({ sort_order: data![i].sort_order }).eq("id", other.id);
    fail("moveProject", b.error);
  }
  done();
}

export async function deleteProject(id: string) {
  await requireAdmin();
  const { data, error } = await db.from("projects").delete().eq("id", id).select("image_path").maybeSingle();
  fail("deleteProject", error);
  if (data?.image_path) await db.storage.from("media").remove([data.image_path]);
  done();
}
