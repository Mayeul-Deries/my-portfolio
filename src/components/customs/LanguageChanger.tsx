import Link from "next/link";
import type { Locale } from "@/lib/i18n";

const names = { fr: "Version française", en: "English version" };

// href: the same page in the other language.
export const LanguageChanger = ({ lang, href }: { lang: Locale; href: string }) => {
  const target = lang === "fr" ? "en" : "fr";
  return (
    <Link
      href={href}
      hrefLang={target}
      lang={target}
      // Starts with the visible text, so voice control users can say what they see (WCAG 2.5.3).
      aria-label={`FR / EN, ${names[target]}`}
      className="flex min-h-11 min-w-11 items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 text-sm text-muted-foreground hover:text-primary"
    >
      <span className={lang === "fr" ? "font-semibold text-foreground" : undefined}>FR</span>
      <span>/</span>
      <span className={lang === "en" ? "font-semibold text-foreground" : undefined}>EN</span>
    </Link>
  );
};
