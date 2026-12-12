import { en, type Messages } from "./en.ts";
import { km } from "./km.ts";

export type Lang = "en" | "km";
export const LANGS: readonly Lang[] = ["en", "km"];
const DICTIONARIES: Record<Lang, Messages> = { en, km };

export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);
export const messages = (lang: Lang): Messages => DICTIONARIES[lang];
export type { Messages };
