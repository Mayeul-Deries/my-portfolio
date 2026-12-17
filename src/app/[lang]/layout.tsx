import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ThemeScript } from "@/components/customs/ThemeScript";
import { fontVariables } from "@/lib/fonts";
import { getDictionary, locales, localePath, SITE_URL, type Locale } from "@/lib/i18n";
import "../globals.css";

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));


const isLocale = (lang: string): lang is Locale => (locales as readonly string[]).includes(lang);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { seo } = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: seo.title,
    description: seo.description,
    alternates: {
      canonical: localePath(lang),
      languages: { fr: "/", en: "/en", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      siteName: "Mayeul Deries",
      title: seo.title,
      description: seo.description,
      url: localePath(lang),
      locale: lang === "fr" ? "fr_FR" : "en_US",
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function RootLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    // suppressHydrationWarning: ThemeScript sets the class before React hydrates.
    <html lang={lang} className={fontVariables} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only z-[60] rounded-md bg-primary font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:px-4 focus:py-3"
        >
          {getDictionary(lang).nav.skip}
        </a>
        {children}
      </body>
    </html>
  );
}
