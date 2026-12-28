// Pure helpers for the admin dashboard and inbox. Type imports only, so it stays testable and client-safe.
import type { ExperienceRow, FaqRow, LeadRow, ProfileRow, ProjectRow, ServiceRow, TestimonialRow } from "./content";

export const collections = [
  { key: "services", label: "Offres", href: "/admin/services", newLabel: "Nouvelle offre" },
  { key: "projects", label: "Réalisations", href: "/admin/projects", newLabel: "Nouvelle réalisation" },
  { key: "faqs", label: "FAQ", href: "/admin/faq", newLabel: "Nouvelle question" },
  { key: "testimonials", label: "Témoignages", href: "/admin/testimonials", newLabel: "Nouveau témoignage" },
  { key: "experiences", label: "Parcours", href: "/admin/experiences", newLabel: "Nouveau parcours" },
] as const;

export type AdminContent = {
  profile: ProfileRow;
  services: ServiceRow[];
  projects: ProjectRow[];
  faqs: FaqRow[];
  testimonials: TestimonialRow[];
  experiences: ExperienceRow[];
};

// Columns added by 0003 are absent until it is applied, so "unread" means an explicit null.
export const isUnread = (lead: Pick<LeadRow, "read_at">) => lead.read_at === null;

export function replyHref({ email, locale, project_type }: Pick<LeadRow, "email" | "locale" | "project_type">) {
  const base = locale === "en" ? "Your request" : "Votre demande";
  const subject = project_type ? `${base} : ${project_type}` : base;
  // Encoded so a crafted address cannot add headers such as ?bcc=.
  return `mailto:${encodeURIComponent(email).replace("%40", "@")}?subject=${encodeURIComponent(subject)}`;
}

export function collectionStats(rows: { published: boolean; updated_at?: string | null }[]) {
  return {
    published: rows.filter((r) => r.published).length,
    total: rows.length,
    updatedAt: rows.reduce<string | null>((max, r) => (r.updated_at && (!max || r.updated_at > max) ? r.updated_at : max), null),
  };
}

const filled = (v: unknown) => (Array.isArray(v) ? v.length > 0 : !!v);

// True when any localized field of the row has French text and no English.
const missingEnglish = (row: object) =>
  Object.values(row).some((v) => v && typeof v === "object" && "fr" in v && "en" in v && filled(v.fr) && !filled(v.en));

export type Todo = { text: string; href: string; action: string };

export function todos({ profile, services, projects, faqs, testimonials, experiences }: AdminContent): Todo[] {
  const list: Todo[] = [];
  const add = (text: string, href: string, action: string) => list.push({ text, href, action });

  if (!profile.siret || !profile.address) add("SIRET ou adresse à renseigner", "/admin/legal", "Mentions légales");
  if (!profile.booking_url) add("Lien de réservation vide", "/admin/profile", "Profil");
  // Without the 0003 column there is nothing to flag: the site still highlights its default offer.
  if (services.some((s) => s.featured !== undefined) && !services.some((s) => s.featured && s.published))
    add("Aucune offre publiée n’est mise en avant", "/admin/services", "Offres");

  for (const s of services) {
    if (s.published && s.price_from === null)
      add(`« ${s.title.fr} » sans prix, affichée « Sur devis »`, `/admin/services/${s.id}`, "Modifier");
  }
  for (const p of projects) {
    if (!p.published) continue;
    const missing = [!p.slug && "adresse de page", !p.image_path && "image", !p.context?.fr && "problème"].filter(Boolean);
    if (missing.length) add(`« ${p.title.fr} » : il manque ${missing.join(", ")}`, `/admin/projects/${p.id}`, "Modifier");
  }

  const published = <T extends { published: boolean }>(rows: T[]) => rows.filter((r) => r.published);
  const localized: [label: string, href: string, rows: object[]][] = [
    ["Profil", "/admin/profile", [profile]],
    ["Offres", "/admin/services", published(services)],
    ["Réalisations", "/admin/projects", published(projects)],
    ["FAQ", "/admin/faq", published(faqs)],
    ["Témoignages", "/admin/testimonials", published(testimonials)],
    ["Parcours", "/admin/experiences", published(experiences)],
  ];
  for (const [label, href, rows] of localized) {
    const n = rows.filter(missingEnglish).length;
    if (n) add(`Texte anglais manquant : ${label}${n > 1 ? ` (${n})` : ""}`, href, "Compléter");
  }
  return list;
}

export function recentChanges({ profile, services, projects, faqs, testimonials, experiences }: AdminContent, limit = 8) {
  const items = [
    { updated_at: profile.updated_at, label: "Profil et mentions légales", href: "/admin/profile" },
    ...services.map((s) => ({ updated_at: s.updated_at, label: `Offre « ${s.title.fr} »`, href: `/admin/services/${s.id}` })),
    ...projects.map((p) => ({ updated_at: p.updated_at, label: `Réalisation « ${p.title.fr} »`, href: `/admin/projects/${p.id}` })),
    ...faqs.map((f) => ({ updated_at: f.updated_at, label: `FAQ « ${f.question.fr} »`, href: `/admin/faq/${f.id}` })),
    ...testimonials.map((t) => ({ updated_at: t.updated_at, label: `Témoignage de ${t.author}`, href: `/admin/testimonials/${t.id}` })),
    ...experiences.map((e) => ({ updated_at: e.updated_at, label: `Parcours « ${e.role.fr} »`, href: `/admin/experiences/${e.id}` })),
  ];
  return items
    .flatMap((i) => (i.updated_at ? [{ ...i, updated_at: i.updated_at }] : []))
    .sort((a, b) => b.updated_at.localeCompare(a.updated_at))
    .slice(0, limit);
}
