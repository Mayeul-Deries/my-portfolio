"use server";

import { redirect } from "next/navigation";
import { requireAdmin, revalidateSite } from "@/lib/admin";
import { db } from "@/lib/db";
import { fieldErrors, parseExperience } from "@/lib/schemas";
import type { FormState } from "../projects/actions";

const done = () => {
  revalidateSite();
  redirect("/admin/experiences?saved=1");
};

// id null = create (hidden by default, like projects).
export async function saveExperience(id: string | null, _prev: FormState, fd: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = parseExperience(fd);
  if (!parsed.success) return { errors: fieldErrors(parsed.error) };
  const { error } = id
    ? await db.from("experiences").update(parsed.data).eq("id", id)
    : await db.from("experiences").insert({ ...parsed.data, published: false });
  if (error) return { message: `Enregistrement impossible : ${error.message}` };
  done();
}

export async function toggleExperience(id: string, published: boolean) {
  await requireAdmin();
  const { error } = await db.from("experiences").update({ published: !published }).eq("id", id);
  if (error) throw new Error(`toggleExperience: ${error.message}`);
  done();
}

export async function deleteExperience(id: string) {
  await requireAdmin();
  const { error } = await db.from("experiences").delete().eq("id", id);
  if (error) throw new Error(`deleteExperience: ${error.message}`);
  done();
}
