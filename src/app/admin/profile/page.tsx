import { requireAdmin } from "@/lib/admin";
import type { ProfileRow } from "@/lib/content";
import { db } from "@/lib/db";
import { saveProfile } from "./actions";
import { ProfileForm } from "./ProfileForm";

export default async function ProfileAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("profile").select("*").single();
  if (error) throw new Error(`Failed to load profile: ${error.message}`);
  const profile = data as ProfileRow;

  return <ProfileForm key={saved ?? "initial"} saved={!!saved} action={saveProfile} profile={profile} />;
}
