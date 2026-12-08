import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, hasValidAdminCookie } from "@backend/lib/auth/admin-cookie";
import { isAppLocale, LOCALE_COOKIE, LOCALE_HEADER, type AppLocale } from "@frontend/i18n/locales";

function localeFrom(request: NextRequest, prefix: string | null): AppLocale {
  if (isAppLocale(prefix)) return prefix;
  const cookie = request.cookies.get(LOCALE_COOKIE)?.value;
  return isAppLocale(cookie) ? cookie : "en";
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const segments = pathname.split("/").filter(Boolean);
  const prefix = segments[0] === "hi" || segments[0] === "ar" ? segments[0] : null;
  const barePath = prefix ? `/${segments.slice(1).join("/")}` || "/" : pathname;
  const locale = localeFrom(request, prefix);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, locale);

  if (barePath.startsWith("/admin") && barePath !== "/admin/login") {
    const session = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    if (!hasValidAdminCookie(session)) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = prefix ? `/${locale}/admin/login` : "/admin/login";
      loginUrl.searchParams.set("next", barePath);
      const redirect = NextResponse.redirect(loginUrl);
      redirect.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
      return redirect;
    }
  }

  if (prefix) {
    const url = request.nextUrl.clone();
    url.pathname = barePath;
    const response = NextResponse.rewrite(url, { request: { headers: requestHeaders } });
    response.cookies.set(LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
    return response;
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/((?!api|_next|images|themes|favicon.ico|.*\\..*).*)"],
};
