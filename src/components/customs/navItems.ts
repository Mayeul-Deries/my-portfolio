import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

// Links shared by the header and the footer; a section with nothing to show has no link.
// The FAQ has none either: it sits beside About, so both anchors would scroll to the same place.
export function navItems(lang: Locale, dict: Dictionary["nav"], { projects, services }: Content) {
  const home = localePath(lang);
  const shown = { work: projects.some((p) => p.slug), services: services.length > 0, process: true, about: true };
  return (["work", "services", "process", "about"] as const)
    .filter((id) => shown[id])
    .map((id) => ({ id, href: `${home}#${id}`, label: dict[id] }));
}
