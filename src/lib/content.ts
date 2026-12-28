import type { Locale, Localized } from "@/lib/i18n";
import { business } from "./business";
import { db, mediaUrl } from "./db";
import type { AvailabilityStatus, ProjectKind, ServiceIcon } from "./schemas";

export type ProjectRow = {
  id: string;
  title: Localized<string>;
  description: Localized<string>;
  role: Localized<string> | null;
  context: Localized<string> | null;
  result: Localized<string> | null;
  features: Localized<string[]>;
  tags: string[];
  stack: string[];
  icon: string;
  github_url: string | null;
  demo_url: string | null;
  image_path: string | null;
  sort_order: number;
  published: boolean;
  slug: string | null;
  kind: ProjectKind | null;
  client: string | null;
  year: number | null;
  solution: Localized<string> | null;
  metrics: { value: string; label: Localized<string> }[];
  featured: boolean;
  updated_at?: string | null;
};

export type ExperienceRow = {
  id: string;
  organization: string;
  kind: "work" | "education";
  role: Localized<string>;
  description: Localized<string>;
  achievements: Localized<string[]>;
  start_date: string; // YYYY-MM-DD
  end_date: string | null; // null = ongoing
  published: boolean;
  updated_at?: string | null;
};

export type ProfileRow = {
  id: 1;
  bio: Localized<string>;
  roles: Localized<string[]>;
  skills: string[];
  location: Localized<string>;
  availability: Localized<string> | null;
  email: string;
  whatsapp: string;
  linkedin_url: string;
  github_url: string;
  headline: Localized<string> | null;
  availability_status: AvailabilityStatus;
  booking_url: string | null;
  // Added by 0003_admin_v2.sql: absent until the migration is applied.
  legal_name?: string | null;
  legal_status?: string | null;
  siret?: string | null;
  address?: string | null;
  publication_director?: string | null;
  vat_note?: Localized<string> | null;
  host_name?: string | null;
  host_address?: string | null;
  host_url?: string | null;
  updated_at?: string | null;
};

export type ServiceRow = {
  id: string;
  slug: string;
  title: Localized<string>;
  summary: Localized<string>;
  deliverables: Localized<string[]>;
  price_from: number | null; // null = on quote
  price_unit: "project" | "day";
  icon: ServiceIcon;
  sort_order: number;
  published: boolean;
  featured?: boolean; // 0003
  updated_at?: string | null; // 0003
};

export type TestimonialRow = {
  id: string;
  author: string;
  author_role: Localized<string> | null;
  company: string | null;
  quote: Localized<string>;
  avatar_path: string | null;
  project_id: string | null;
  sort_order: number;
  published: boolean;
  updated_at?: string | null;
};

export type FaqRow = {
  id: string;
  question: Localized<string>;
  answer: Localized<string>;
  sort_order: number;
  published: boolean;
  updated_at?: string | null;
};

export type LeadRow = {
  id: string;
  created_at: string;
  name: string;
  email: string;
  company: string | null;
  project_type: string | null;
  budget: string | null;
  message: string;
  locale: Locale;
  source: string | null;
  read_at?: string | null; // 0003; null = unread
};

type Rows = {
  projects: ProjectRow[];
  experiences: ExperienceRow[];
  profile: ProfileRow;
  services: ServiceRow[];
  testimonials: TestimonialRow[];
  faqs: FaqRow[];
};

// Admin textareas: a blank line starts a new paragraph.
export const paragraphs = (text: string | null | undefined) =>
  (text ?? "")
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

const bySortOrder = <T extends { sort_order: number }>(rows: T[]) => [...rows].sort((a, b) => a.sort_order - b.sort_order);

// Rows hold both languages; components only ever see the strings of the current one.
export function localize({ projects, experiences, profile, services, testimonials, faqs }: Rows, lang: Locale) {
  // Until an offer is flagged in the admin, keep highlighting the one that was hard-coded before.
  const hasFeatured = services.some((s) => s.featured);
  const vatNote = profile.vat_note?.[lang] || null;
  return {
    // Empty or missing columns fall back to business.ts.
    legal: {
      name: profile.legal_name || business.name,
      status: profile.legal_status || null,
      siret: profile.siret || business.siret,
      address: profile.address || business.address,
      publicationDirector: profile.publication_director || profile.legal_name || business.name,
      vatNote, // null = dictionary default
      host: {
        name: profile.host_name || business.host.name,
        address: profile.host_address || business.host.address,
        website: profile.host_url || business.host.website,
      },
    },
    profile: {
      bio: profile.bio[lang],
      roles: profile.roles[lang],
      headline: profile.headline?.[lang] || null,
      available: profile.availability_status === "available",
      bookingUrl: profile.booking_url,
      skills: profile.skills,
      location: profile.location[lang],
      email: profile.email,
      // The number is sent reversed so it never appears as-is in the HTML; Contact rebuilds it on click.
      whatsapp: [...profile.whatsapp].reverse().join(""),
      linkedin: profile.linkedin_url,
      github: profile.github_url,
    },
    projects: bySortOrder(projects).map((p) => ({
      id: p.id,
      slug: p.slug,
      kind: p.kind,
      client: p.client,
      year: p.year,
      title: p.title[lang],
      description: p.description[lang],
      role: p.role?.[lang] || null,
      problem: paragraphs(p.context?.[lang]),
      solution: paragraphs(p.solution?.[lang]),
      result: paragraphs(p.result?.[lang]),
      features: p.features[lang],
      metrics: p.metrics.map((m) => ({ value: m.value, label: m.label[lang] })),
      featured: p.featured,
      image: p.image_path ? mediaUrl(p.image_path) : null,
      tags: p.tags,
      stack: p.stack,
      github: p.github_url,
      demo: p.demo_url,
    })),
    experiences: [...experiences]
      // Newest first; on equal start, ongoing ("9999") before finished.
      .sort((a, b) => b.start_date.localeCompare(a.start_date) || (b.end_date ?? "9999").localeCompare(a.end_date ?? "9999"))
      .map((e) => ({
        company: e.organization,
        type: e.kind,
        role: e.role[lang],
        description: e.description[lang],
        start: e.start_date,
        end: e.end_date,
      })),
    services: bySortOrder(services).map((s) => ({
      slug: s.slug,
      title: s.title[lang],
      summary: s.summary[lang],
      deliverables: s.deliverables[lang],
      priceFrom: s.price_from,
      priceUnit: s.price_unit,
      icon: s.icon,
      featured: hasFeatured ? !!s.featured : s.slug === "site-vitrine-admin",
    })),
    testimonials: bySortOrder(testimonials).map((t) => ({
      author: t.author,
      role: t.author_role?.[lang] || null,
      company: t.company,
      quote: t.quote[lang],
      avatar: t.avatar_path ? mediaUrl(t.avatar_path) : null,
      projectId: t.project_id,
    })),
    faqs: bySortOrder(faqs).map((f) => ({ question: f.question[lang], answer: f.answer[lang] })),
  };
}

export async function getContent(lang: Locale) {
  const published = (table: string) => db.from(table).select("*").eq("published", true);
  const [projects, experiences, profile, services, testimonials, faqs] = await Promise.all([
    published("projects"),
    published("experiences"),
    db.from("profile").select("*").single(),
    published("services"),
    published("testimonials"),
    published("faqs"),
  ]);
  // Fail the build rather than publish an empty page.
  const error = projects.error ?? experiences.error ?? profile.error ?? services.error ?? testimonials.error ?? faqs.error;
  if (error) throw new Error(`Failed to load content: ${error.message}`);
  return localize(
    {
      projects: projects.data!,
      experiences: experiences.data!,
      profile: profile.data,
      services: services.data!,
      testimonials: testimonials.data!,
      faqs: faqs.data!,
    },
    lang,
  );
}

export type Content = ReturnType<typeof localize>;
