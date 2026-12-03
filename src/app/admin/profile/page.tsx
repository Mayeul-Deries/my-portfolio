import { requireAdmin } from "@/lib/admin";
import type { ProfileRow } from "@/lib/content";
import { db, mediaUrl } from "@/lib/db";
import { saveProfile } from "./actions";
import { ProfileForm } from "./ProfileForm";

export default async function ProfileAdmin({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const { data, error } = await db.from("profile").select("*").single();
  if (error) throw new Error(`Failed to load profile: ${error.message}`);
  const profile = data as ProfileRow;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Profil</h1>
      <p role="status" className="text-sm text-primary">
        {saved && "Enregistré, en ligne immédiatement."}
      </p>
      <ProfileForm action={saveProfile} profile={profile} cvUrl={profile.cv_path ? mediaUrl(profile.cv_path) : null} />
    </div>
  );
}
