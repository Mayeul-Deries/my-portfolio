"use server";

import { redirect } from "next/navigation";
import { requireAdmin, revalidateSite } from "@/lib/admin";
import { db } from "@/lib/db";
import { fieldErrors, parseProfile } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

const CV_PATH = "cv/cv.pdf";
const MAX_CV_BYTES = 4 * 1024 * 1024;

export async function saveProfile(_prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseProfile(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };

  const cv = fd.get("cv");
  const hasCv = cv instanceof File && cv.size > 0;
  if (hasCv && cv.type !== "application/pdf") return { errors: { cv: ["PDF uniquement."] } };
  if (hasCv && cv.size > MAX_CV_BYTES) return { errors: { cv: ["4 Mo maximum."] } };
  if (hasCv) {
    // shortcut: fixed path, so the Storage CDN may serve the old CV for up to an hour after a replace; version the name when phase 2 links it.
    const { error } = await db.storage.from("media").upload(CV_PATH, cv, { upsert: true, contentType: "application/pdf" });
    if (error) return { message: `Envoi du CV impossible : ${error.message}` };
  }

  const { error } = await db
    .from("profile")
    .update({ ...parsed.data, ...(hasCv && { cv_path: CV_PATH }) })
    .eq("id", 1);
  if (error) return { message: `Enregistrement impossible : ${error.message}` };

  revalidateSite();
  redirect("/admin/profile?saved=1");
}
