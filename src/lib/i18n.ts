import fr from "@/dictionaries/fr.json";
import en from "@/dictionaries/en.json";
import type { Locale } from "./routes";

export { localePath, locales, tradePath, type Locale } from "./routes";
export type Dictionary = typeof fr;
export type Localized<T> = Record<Locale, T>;

export const SITE_URL = "https://mayeulderies.fr";
export const getDictionary = (lang: Locale): Dictionary => (lang === "fr" ? fr : en);
