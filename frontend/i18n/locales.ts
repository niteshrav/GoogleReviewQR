export const locales = ["en", "hi", "ar"] as const;
export type AppLocale = (typeof locales)[number];
export const defaultLocale: AppLocale = "en";
export const LOCALE_COOKIE = "prooflyn-locale";
export const LOCALE_HEADER = "x-prooflyn-locale";

export function isAppLocale(value: string | null | undefined): value is AppLocale {
  return value === "en" || value === "hi" || value === "ar";
}

/** Browser URL may include /hi or /ar while the app route stays unprefixed. */
export function stripLocalePrefix(pathname: string) {
  return pathname.replace(/^\/(hi|ar)(?=\/|$)/, "") || "/";
}
