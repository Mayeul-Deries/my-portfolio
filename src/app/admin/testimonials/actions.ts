"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, moveRow, saved, saveRowWithImage, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseTestimonial } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveTestimonial(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseTestimonial(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const values = { ...parsed.data, published: fd.get("published") === "on" };
  const { imageError, error, id: rowId } = await saveRowWithImage("testimonials", "avatar_path", id, values, fd);
  if (imageError) return { errors: { image: [imageError] } };
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  saved("testimonials", rowId!);
}

export async function toggleTestimonial(id: string, published: boolean) {
  await togglePublishedRow("testimonials", id, published);
}

export async function moveTestimonial(id: string, dir: -1 | 1) {
  await moveRow("testimonials", id, dir);
}

export async function deleteTestimonial(id: string) {
  await deleteRow("testimonials", id, "avatar_path");
}
