import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { getContent } from "@/lib/content";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { LanguageChanger } from "./LanguageChanger";
import { MobileMenu } from "./MobileMenu";
import { navItems } from "./navItems";
import { ThemeChanger } from "./ThemeChanger";

// alternateHref: the same page in the other language.
type Props = { lang: Locale; dict: Dictionary["nav"]; alternateHref: string };

export const Navbar = async ({ lang, dict, alternateHref }: Props) => {
  const home = localePath(lang);
  const items = navItems(lang, dict, await getContent(lang));
  const cta = (
    <a href={`${home}#contact`} className={cn(buttonVariants({ size: "sm" }), "px-4 text-[0.9375rem]")}>
      {dict.cta}
    </a>
  );

  return (
    <header className="sticky top-0 z-50 border-b bg-background">
      <div className="mx-auto flex h-[72px] max-w-[75rem] items-center gap-5 px-[clamp(14px,3vw,32px)]">
        <Link
          href={home}
          className="flex min-h-11 items-center gap-2.5 whitespace-nowrap rounded-md font-display text-[1.0625rem] font-bold"
        >
          <Image src="/brand/logo-mark.svg" alt="" width={28} height={28} unoptimized />
          Mayeul Deries
        </Link>
        <nav aria-label={dict.label} className="ml-auto hidden lg:block">
          <ul role="list" className="flex gap-0.5">
            {items.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  className="flex min-h-11 min-w-11 items-center justify-center rounded-md px-3 text-[0.9375rem] text-muted-foreground hover:bg-secondary hover:text-foreground"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <div className="hidden lg:block">
            <LanguageChanger lang={lang} href={alternateHref} />
          </div>
          <ThemeChanger label={dict.theme} />
          <MobileMenu items={items} label={dict.label} menu={dict.menu}>
            <div className="mt-5 flex flex-col gap-3">
              {cta}
              <div className="self-start">
                <LanguageChanger lang={lang} href={alternateHref} />
              </div>
            </div>
          </MobileMenu>
        </div>
        <div className="hidden lg:block">{cta}</div>
      </div>
    </header>
  );
};
