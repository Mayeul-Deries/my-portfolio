import { requireAdmin } from "@/lib/admin";
import type { ProfileRow } from "@/lib/content";
import { db } from "@/lib/db";
import { saveLegal } from "./actions";
import { LegalForm } from "./LegalForm";

export default async function LegalAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  // "*": the legal columns do not exist before 0003_admin_v2.sql.
  const { data, error } = await db.from("profile").select("*").single();
  if (error) throw new Error(`Failed to load profile: ${error.message}`);

  return <LegalForm key={saved ?? "initial"} saved={!!saved} action={saveLegal} profile={data as ProfileRow} />;
}
