import "server-only";
import { cookies } from "next/headers";
import { isLang, messages, type Lang } from "./index.ts";

export const LANG_COOKIE = "lang";

export async function currentLang(): Promise<Lang> {
  const value = (await cookies()).get(LANG_COOKIE)?.value;
  return isLang(value) ? value : "en";
}

/** The dictionary for this request's language (cookie set by /lang). */
export const getMessages = async () => messages(await currentLang());
