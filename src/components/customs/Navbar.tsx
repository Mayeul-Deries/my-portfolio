import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LanguageChanger } from "./LanguageChanger";
import { MobileMenu } from "./MobileMenu";
import { ThemeChanger } from "./ThemeChanger";

// alternateHref: the same page in the other language.
type Props = { lang: Locale; dict: Dictionary["nav"]; alternateHref: string };

export const Navbar = ({ lang, dict, alternateHref }: Props) => {
  const home = localePath(lang);
  const items = (["services", "work", "process", "about", "faq"] as const).map((id) => ({
    href: `${home}#${id}`,
    label: dict[id],
  }));
  const controls = (
    <>
      <LanguageChanger lang={lang} href={alternateHref} />
      <ThemeChanger label={dict.theme} />
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link href={home} className="flex min-h-11 min-w-11 items-center gap-2 rounded-md">
          <Image src="/brand/logo-mark.svg" alt="" width={36} height={36} unoptimized className="dark:hidden" />
          <Image src="/brand/logo-mark-dark.svg" alt="" width={36} height={36} unoptimized className="hidden dark:block" />
          <span className="sr-only whitespace-nowrap font-display font-semibold lg:not-sr-only">Mayeul Deries</span>
        </Link>
        <nav aria-label={dict.label} className="hidden md:block">
          <ul className="flex items-center text-sm">
            {items.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="flex min-h-11 min-w-11 items-center justify-center whitespace-nowrap rounded-md px-1.5 text-muted-foreground hover:text-primary lg:px-2"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 items-center gap-1">
          <div className="hidden items-center md:flex">{controls}</div>
          <a
            href={`${home}#contact`}
            className={cn(buttonVariants(), "h-auto min-h-11 shrink whitespace-normal px-3 text-center leading-tight")}
          >
            {dict.cta}
          </a>
          <MobileMenu items={items} label={dict.label} menu={dict.menu} close={dict.close}>
            {controls}
          </MobileMenu>
        </div>
      </div>
    </header>
  );
};
