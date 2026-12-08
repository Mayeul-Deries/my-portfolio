"use server";

import { requireAdmin } from "@/lib/admin";
import { deleteRow, done, moveRow, saveRowWithImage, togglePublishedRow } from "@/lib/admin-crud";
import { fieldErrors, parseTestimonial } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

export async function saveTestimonial(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseTestimonial(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { imageError, error } = await saveRowWithImage("testimonials", "avatar_path", id, parsed.data, fd);
  if (imageError) return { errors: { image: [imageError] } };
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  done("testimonials");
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
