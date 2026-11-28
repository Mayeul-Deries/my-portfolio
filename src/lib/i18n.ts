import fr from "@/dictionaries/fr.json";
import en from "@/dictionaries/en.json";

export const locales = ["fr", "en"] as const;
export type Locale = (typeof locales)[number];
export type Dictionary = typeof fr;
export type Localized<T> = Record<Locale, T>;

export const SITE_URL = "https://mayeulderies.fr";
export const localePath = (lang: Locale) => (lang === "fr" ? "/" : `/${lang}`);
export const getDictionary = (lang: Locale): Dictionary => (lang === "fr" ? fr : en);
