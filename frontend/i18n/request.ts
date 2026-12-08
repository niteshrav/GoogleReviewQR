import { getRequestConfig } from "next-intl/server";
import { cookies, headers } from "next/headers";
import { defaultLocale, isAppLocale, LOCALE_COOKIE, LOCALE_HEADER } from "./locales";

export default getRequestConfig(async () => {
  const headerStore = await headers();
  const cookieStore = await cookies();
  const fromHeader = headerStore.get(LOCALE_HEADER);
  const fromCookie = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale = isAppLocale(fromHeader) ? fromHeader : isAppLocale(fromCookie) ? fromCookie : defaultLocale;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
