import "server-only";
import { createAuthClient } from "@/lib/supabase-auth";
import type { AdminContent } from "@/lib/admin-dashboard";
import type { LeadRow } from "@/lib/content";
import { db } from "@/lib/db";

// Every read uses select("*") so it works before and after 0003_admin_v2.sql.
export async function loadContent(): Promise<AdminContent> {
  const [profile, services, projects, faqs, testimonials, experiences] = await Promise.all([
    db.from("profile").select("*").single(),
    db.from("services").select("*").order("sort_order"),
    db.from("projects").select("*").order("sort_order"),
    db.from("faqs").select("*").order("sort_order"),
    db.from("testimonials").select("*").order("sort_order"),
    db.from("experiences").select("*"),
  ]);
  const error = profile.error ?? services.error ?? projects.error ?? faqs.error ?? testimonials.error ?? experiences.error;
  if (error) throw new Error(`Failed to load content: ${error.message}`);
  return {
    profile: profile.data,
    services: services.data!,
    projects: projects.data!,
    faqs: faqs.data!,
    testimonials: testimonials.data!,
    experiences: experiences.data!,
  };
}

export async function loadLeads() {
  const { data, error } = await db.from("leads").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(`Failed to load leads: ${error.message}`);
  return data as LeadRow[];
}

// For the layout, which also wraps the login page: no redirect, and nothing for anyone but the admin.
export async function unreadCount() {
  const {
    data: { user },
  } = await (await createAuthClient()).auth.getUser();
  const admin = process.env.ADMIN_EMAIL?.toLowerCase();
  if (!user?.email || user.email.toLowerCase() !== admin) return 0;
  // Errors (count null) until 0003 adds read_at: no badge.
  const { count } = await db.from("leads").select("*", { count: "exact", head: true }).is("read_at", null);
  return count ?? 0;
}
