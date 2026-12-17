import Image from "next/image";
import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";
import type { Content } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

type Props = { lang: Locale; dict: Dictionary["footer"]; profile: Content["profile"] };

const linkClass = "flex min-h-11 items-center rounded-md text-sm text-muted-foreground hover:text-primary";

export const Footer = ({ lang, dict, profile }: Props) => {
  const home = localePath(lang);
  const socials = [
    { href: `mailto:${profile.email}`, label: dict.email, icon: Mail },
    { href: profile.linkedin, label: "LinkedIn", icon: Linkedin, external: true },
    { href: profile.github, label: "GitHub", icon: Github, external: true },
  ];

  return (
    <footer className="border-t">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3">
            <Image src="/brand/logo-mark.svg" alt="" width={36} height={36} unoptimized className="dark:hidden" />
            <Image src="/brand/logo-mark-dark.svg" alt="" width={36} height={36} unoptimized className="hidden dark:block" />
            <p className="text-sm text-muted-foreground">{dict.tagline}</p>
          </div>
          <nav aria-label={dict.label} className="flex flex-col md:items-end">
            <ul className="flex flex-wrap gap-x-6">
              {(["services", "work", "faq", "contact"] as const).map((id) => (
                <li key={id}>
                  <a href={`${home}#${id}`} className={linkClass}>
                    {dict[id]}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-6">
              {(["legal", "privacy"] as const).map((page) => (
                <li key={page}>
                  <Link href={localePath(lang, page)} className={linkClass}>
                    {dict[page]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
          <p className="text-sm text-muted-foreground">© {new Date().getFullYear()} Mayeul Deries</p>
          <ul className="-mx-3 flex">
            {socials.map(({ href, label, icon: Icon, external }) => (
              <li key={label}>
                <a
                  href={href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="flex size-11 items-center justify-center rounded-md text-muted-foreground hover:text-primary"
                >
                  <Icon aria-hidden className="size-5" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  );
};
