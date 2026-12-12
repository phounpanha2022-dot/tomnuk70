import { NextResponse, type NextRequest } from "next/server";
import { isLang } from "@/lib/i18n/index.ts";
import { LANG_COOKIE } from "@/lib/i18n/server.ts";

/** GET /lang?to=km sets the language cookie and returns to the page the link was on (same origin only). */
export function GET(request: NextRequest) {
  const referer = request.headers.get("referer");
  const back = referer && new URL(referer).origin === request.nextUrl.origin ? referer : "/";
  const response = NextResponse.redirect(new URL(back, request.url));
  const to = request.nextUrl.searchParams.get("to");
  if (isLang(to)) response.cookies.set(LANG_COOKIE, to, { path: "/", maxAge: 31_536_000, sameSite: "lax" });
  return response;
}
