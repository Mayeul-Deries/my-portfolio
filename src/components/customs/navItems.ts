import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

// Section links shared by the header and the footer; a section with nothing to show has no link.
export function navItems(lang: Locale, dict: Dictionary["nav"], { projects, services, faqs }: Content) {
  const home = localePath(lang);
  const shown = { work: projects.some((p) => p.slug), services: services.length > 0, process: true, about: true, faq: faqs.length > 0 };
  return (["work", "services", "process", "about", "faq"] as const)
    .filter((id) => shown[id])
    .map((id) => ({ href: `${home}#${id}`, label: dict[id] }));
}
