"use client";

import { useTranslations } from "next-intl";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";

const features = [
  { title: "privateTitle", body: "privateBody", icon: "chat" },
  { title: "googleTitle", body: "googleBody", icon: "google" },
  { title: "liveTitle", body: "liveBody", icon: "chart" },
  { title: "secureTitle", body: "secureBody", icon: "shield" },
] as const;

const stats = [
  { title: "trust", body: "trustBody" },
  { title: "reputation", body: "reputationBody" },
  { title: "revenue", body: "revenueBody" },
] as const;

function Icon({ name }: { name: (typeof features)[number]["icon"] }) {
  const common = "h-4 w-4";
  if (name === "google") {
    return (
      <span className={`${common} text-[13px] font-bold leading-none text-[#4285F4]`} aria-hidden>
        G
      </span>
    );
  }
  if (name === "chart") {
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M4 19V5M4 19h16" />
        <path d="M8 15l4-5 3 3 5-7" />
      </svg>
    );
  }
  if (name === "shield") {
    return (
      <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={common} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M5 16.5A7 7 0 0112 6a7 7 0 017 10.5" />
      <path d="M8 17h8" />
    </svg>
  );
}

export function HeroArtwork() {
  const t = useTranslations("home.art");

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-border bg-white p-4 shadow-[var(--shadow-lg)] sm:p-5">
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
        <div className="min-w-0">
          <ProoflynLogo variant="horizontal" tagline />
          <h2 className="mt-4 text-2xl font-semibold leading-tight tracking-tight text-navy sm:text-3xl">
            {t("headline1")}
            <span className="mt-1 block text-brand">{t("headline2")}</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted">{t("body")}</p>
          <ul className="mt-4 space-y-2.5">
            {features.map((item) => (
              <li key={item.title} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-brand">
                  <Icon name={item.icon} />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-navy">{t(item.title)}</span>
                  <span className="block text-xs text-muted">{t(item.body)}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <div className="flex gap-2">
            <div className="min-w-0 flex-1 rounded-2xl border border-border bg-white px-3 py-2 shadow-sm">
              <p className="text-xs font-semibold text-navy">
                <span className="text-[#4285F4]">G </span>
                <span className="text-amber-500" aria-hidden>
                  ★★★★★
                </span>
              </p>
              <p className="mt-1 text-xs text-muted">{t("amazing")}</p>
            </div>
            <div className="min-w-0 flex-1 rounded-2xl border border-border bg-white px-3 py-2 shadow-sm">
              <p className="text-xs text-amber-500" aria-hidden>
                ★★★★★
              </p>
              <p className="mt-1 text-xs text-muted">{t("loved")}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 rounded-2xl bg-slate-50 p-3 text-center">
            <div>
              <p className="text-[10px] text-muted">{t("totalReviews")}</p>
              <p className="text-sm font-semibold text-navy">1,248</p>
            </div>
            <div>
              <p className="text-[10px] text-muted">{t("avgRating")}</p>
              <p className="text-sm font-semibold text-navy">4.7</p>
            </div>
            <div>
              <p className="text-[10px] text-muted">{t("responses")}</p>
              <p className="text-sm font-semibold text-navy">320</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-border bg-white p-3 text-center shadow-sm">
              <ProoflynLogo variant="mark" markClassName="mx-auto h-7 w-auto" />
              <p className="mt-2 text-sm font-semibold leading-snug text-brand">{t("value")}</p>
              <div className="mx-auto mt-2 grid h-16 w-16 grid-cols-5 gap-0.5" aria-hidden>
                {Array.from({ length: 25 }).map((_, index) => (
                  <span
                    key={index}
                    className={index % 3 === 0 ? "bg-white" : "bg-navy"}
                  />
                ))}
              </div>
              <p className="mt-2 text-[11px] leading-snug text-muted">{t("scan")}</p>
            </div>

            <div className="flex flex-col justify-between rounded-[24px] border-4 border-navy bg-white p-3 shadow-sm">
              <div>
                <p className="text-sm font-semibold leading-snug text-navy">{t("phoneTitle")}</p>
                <p className="mt-1 text-amber-500" aria-hidden>
                  ★★★★★
                </p>
                <p className="mt-2 rounded-lg bg-slate-50 px-2 py-2 text-[11px] text-muted">{t("placeholder")}</p>
              </div>
              <div>
                <p className="mt-2 rounded-lg bg-brand px-2 py-1.5 text-center text-xs font-semibold text-white">
                  {t("submit")}
                </p>
                <p className="mt-1.5 text-[10px] leading-snug text-muted">{t("privateNote")}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border pt-3 sm:grid-cols-3">
        {stats.map((item) => (
          <div key={item.title} className="min-w-0 rounded-xl bg-slate-50 px-3 py-2">
            <p className="text-xs font-semibold text-navy">{t(item.title)}</p>
            <p className="text-[11px] text-muted">{t(item.body)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
