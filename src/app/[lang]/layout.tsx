import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, locales, localePath, SITE_URL, type Locale } from "@/lib/i18n";
import "./globals.css";

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

// Runs before paint so the saved theme applies without a flash; dark is the default.
const themeScript = `try{document.documentElement.classList.toggle("dark",localStorage.getItem("theme")!=="light")}catch(e){}`;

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
    icons: { icon: "/lettre-m.svg" },
  };
}

export default async function RootLayout({ children, params }: Props & { children: React.ReactNode }) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    // suppressHydrationWarning: themeScript sets the class before React hydrates.
    <html lang={lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
