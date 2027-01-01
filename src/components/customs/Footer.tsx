import { Github, Linkedin, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";
import { getContent, type Content } from "@/lib/content";
import { getDictionary, localePath, tradePath, type Dictionary, type Locale } from "@/lib/i18n";
import { trades } from "@/lib/trades";
import { cn } from "@/lib/utils";
import { navItems } from "./navItems";
import { WhatsAppLink } from "./WhatsAppLink";

// `profile` is still passed by other pages; the footer reads the content itself to know which sections exist.
type Props = { lang: Locale; dict: Dictionary["footer"]; profile?: Content["profile"] };

// 44px targets for touch; tighter lines with a mouse.
const link =
  "inline-flex min-h-11 min-w-11 items-center gap-2.5 rounded-md underline-offset-4 hover:text-foreground hover:underline pointer-fine:min-h-8";
const title = "mb-1 font-semibold text-foreground";
const icon = "size-4 shrink-0";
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
  const pages = [
    { href: localePath(lang), label: dict.home },
    ...navItems(lang, getDictionary(lang).nav, content),
    { href: localePath(lang, "mayeul-deries"), label: dict.profile },
  ];
  const socials = [
    { href: profile.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: profile.github, label: "GitHub", Icon: Github },
  ].filter((s) => s.href);
  // Trade pages are French only.
  const french = lang === "fr";

  return (
    <footer className="pb-10 pt-12 text-sm text-muted-foreground">
      <div className="mx-auto max-w-[75rem] px-[clamp(14px,3vw,32px)]">
        <div
          className={cn(
            "grid gap-x-8 gap-y-10 md:grid-cols-2",
            french ? "lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)_minmax(0,4fr)_minmax(0,5fr)]" : "lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,3fr)]",
          )}
        >
          <div>
            <p className="font-display text-2xl font-bold tracking-[-0.03em] text-foreground">Mayeul Deries</p>
            <p className="mt-3 max-w-[30em] text-pretty">{dict.text}</p>
          </div>
          <nav aria-labelledby="footer-navigation">
            <p id="footer-navigation" className={title}>
              {dict.navigation}
            </p>
            <ul role="list" className="columns-2 gap-x-6">
              {pages.map(({ href, label }) => (
                <li key={href} className="break-inside-avoid">
                  <Link href={href} className={link}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {french && (
            <nav aria-labelledby="footer-trades">
              <p id="footer-trades" className={title}>
                {dict.trades}
              </p>
              <ul role="list" className="columns-2 gap-x-6 md:columns-1">
                {trades.map(({ slug, label }) => (
                  <li key={slug} className="break-inside-avoid">
                    <Link href={tradePath(slug)} className={link}>
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          <nav aria-labelledby="footer-contact">
            <p id="footer-contact" className={title}>
              {dict.contact}
            </p>
            <ul role="list">
              <li>
                <a href={`mailto:${profile.email}`} className={link}>
                  <Mail aria-hidden="true" className={icon} />
                  <span className="min-w-0 break-all">{profile.email}</span>
                </a>
              </li>
              <li>
                <WhatsAppLink reversedPhone={profile.whatsapp} className={link}>
                  <MessageCircle aria-hidden="true" className={icon} />
                  WhatsApp
                </WhatsAppLink>
              </li>
              {socials.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a href={href} target="_blank" rel="noopener noreferrer" className={link}>
                    <Icon aria-hidden="true" className={icon} />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-x-8 gap-y-1 border-t pt-4 text-[0.8125rem]">
          <p className="text-pretty">{line.join(" · ")}</p>
          <nav aria-label={dict.label}>
            <ul role="list" className="flex flex-wrap gap-x-5">
              {(["legal", "privacy"] as const).map((page) => (
                <li key={page}>
                  <Link href={localePath(lang, page)} className={link}>
                    {dict[page]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
};
