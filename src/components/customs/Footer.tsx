import Link from "next/link";
import { getContent, type Content } from "@/lib/content";
import { getDictionary, localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { navItems } from "./navItems";

// `profile` is still passed by other pages; the footer reads the content itself to know which sections exist.
type Props = { lang: Locale; dict: Dictionary["footer"]; profile?: Content["profile"] };

const link =
  "inline-flex min-h-11 min-w-11 items-center justify-center rounded-md hover:text-foreground hover:underline underline-offset-4";
// business.ts placeholders must not be published.
const real = (value: string) => (value === "TODO" ? null : value);

export const Footer = async ({ lang, dict }: Props) => {
  const content = await getContent(lang);
  const { legal, profile } = content;
  const line = [
    legal.name,
    legal.status,
    real(legal.address),
    real(legal.siret) && `SIRET ${legal.siret}`,
    legal.vatNote ?? dict.vat,
  ].filter(Boolean);
  const socials = [
    { href: profile.linkedin, label: "LinkedIn" },
    { href: profile.github, label: "GitHub" },
  ].filter((s) => s.href);

  return (
    <footer className="pb-12 pt-10 text-sm text-muted-foreground">
      <div className="mx-auto max-w-[75rem] px-[clamp(14px,3vw,32px)]">
        <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3">
          <p>{dict.tagline}</p>
          <nav aria-label={dict.label}>
            <ul role="list" className="flex flex-wrap gap-x-5">
              {navItems(lang, getDictionary(lang).nav, content).map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className={link}>
                    {label}
                  </a>
                </li>
              ))}
              {socials.map(({ href, label }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 border-t pt-4">
          <p>{line.join(" · ")}</p>
          {(["legal", "privacy"] as const).map((page) => (
            <Link key={page} href={localePath(lang, page)} className={link}>
              {dict[page]}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
};
