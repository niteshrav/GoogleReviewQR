"use client";

import { Suspense } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { LOCALE_COOKIE, stripLocalePrefix, type AppLocale } from "@frontend/i18n/locales";

const options: { value: AppLocale; label: string }[] = [
  { value: "en", label: "English" },
  { value: "hi", label: "हिन्दी" },
  { value: "ar", label: "العربية" },
];

export function LanguageSwitcher({ className = "" }: { className?: string }) {
  return (
    <Suspense fallback={<span className={`inline-block h-10 w-28 rounded-xl border border-border bg-white ${className}`} />}>
      <LanguageSwitcherControl className={className} />
    </Suspense>
  );
}

function LanguageSwitcherControl({ className = "" }: { className?: string }) {
  const t = useTranslations("common");
  const locale = useLocale();
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const router = useRouter();

  function change(next: string) {
    if (next !== "en" && next !== "hi" && next !== "ar") return;
    document.cookie = `${LOCALE_COOKIE}=${next}; Path=/; Max-Age=31536000; SameSite=Lax`;
    const path = stripLocalePrefix(pathname);
    const stable = path.startsWith("/r/") || path.startsWith("/dine/") || path.startsWith("/api");
    const nextPath = stable || next === "en" ? path : `/${next}${path === "/" ? "" : path}`;
    const query = searchParams.toString();
    router.push(query ? `${nextPath}?${query}` : nextPath);
    router.refresh();
  }

  return (
    <label className={`inline-flex items-center ${className}`}>
      <span className="sr-only">{t("language")}</span>
      <select
        value={locale}
        onChange={(event) => change(event.target.value)}
        aria-label={t("language")}
        className="h-10 max-w-[9.5rem] rounded-xl border border-border bg-white px-2 text-sm font-medium text-foreground shadow-sm"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
