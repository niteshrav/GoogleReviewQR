"use client";

import { useTranslations } from "next-intl";

export type PublicPlanCard = {
  key: string;
  name: string;
  tagline: string | null;
  priceInr: number;
  setupFeeInr: number;
  features: string[];
  highlighted: boolean;
};

type PricingSectionProps = {
  plans: PublicPlanCard[];
};

function catalogLine(lines: Record<string, string>, text: string) {
  const key = text.trim().replaceAll(".", "");
  return lines[key] ?? text;
}

export function PricingSection({ plans }: PricingSectionProps) {
  const t = useTranslations("pricing");
  const lines = t.raw("lines") as Record<string, string>;
  if (plans.length === 0) {
    return null;
  }

  return (
    <section id="pricing" className="border-t border-border bg-white py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <p className="text-sm font-semibold text-brand">{t("eyebrow")}</p>
        <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("title")}</h2>
        <p className="mt-3 max-w-2xl text-muted">{t("body")}</p>

        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/80 px-4 py-3 sm:px-5">
          <p className="text-sm font-semibold text-emerald-800">{t("promoTitle")}</p>
          <p className="mt-1 text-xs text-emerald-700/90">{t("promoBody")}</p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan) => {
            const setupFree = plan.setupFeeInr === 0;
            const isPremium = plan.key === "premium" || plan.highlighted;

            return (
              <article
                key={plan.key}
                className={`relative flex h-full flex-col rounded-2xl border bg-card p-6 shadow-[var(--shadow-card)] ${
                  isPremium
                    ? "border-brand ring-2 ring-brand/25 shadow-[var(--shadow-lg)]"
                    : "border-border"
                }`}
              >
                {setupFree ? (
                  <span className="absolute -top-3 end-4 rounded-full bg-emerald-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow-sm">
                    {t("freeSetup")}
                  </span>
                ) : null}

                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-xl font-semibold">{catalogLine(lines, plan.name)}</h3>
                    {plan.tagline ? (
                      <p className="mt-1 text-sm text-muted">{catalogLine(lines, plan.tagline)}</p>
                    ) : null}
                  </div>
                  {isPremium ? (
                    <span className="rounded-full bg-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                      {t("popular")}
                    </span>
                  ) : plan.key === "dinepro" ? (
                    <span className="rounded-full bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy">
                      {t("restaurants")}
                    </span>
                  ) : null}
                </div>

                <p className="mt-5 text-3xl font-semibold tracking-tight text-foreground">
                {plan.priceInr === 0 ? (
                  t("free")
                ) : (
                  <span className="keep-ltr">
                    ₹{plan.priceInr}
                    <span className="text-base font-medium text-muted">{t("perMonth")}</span>
                  </span>
                )}
                </p>
                {setupFree ? (
                  <p className="mt-1 text-xs font-medium text-emerald-700">
                    {t("setupWas")} <span className="keep-ltr line-through opacity-70">₹2,999</span> →{" "}
                    <span className="font-semibold">{t("free")}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-muted">{t("setupFee", { amount: plan.setupFeeInr })}</p>
                )}

                <ul className="mt-6 flex-1 space-y-2 text-sm text-muted">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex gap-2">
                      <span className="text-brand">✓</span>
                      <span>{catalogLine(lines, feature)}</span>
                    </li>
                  ))}
                </ul>

                <a
                  href={`/get-started?plan=${encodeURIComponent(plan.key)}`}
                  className={`mt-8 inline-flex min-h-11 items-center justify-center rounded-xl px-4 text-sm font-semibold transition-colors ${
                    isPremium || plan.key === "dinepro"
                      ? "bg-brand text-white hover:bg-brand-dark"
                      : "border border-border bg-white text-foreground hover:bg-brand-soft"
                  }`}
                >
                  {plan.key === "dinepro" ? t("startDine") : t("getStarted")}
                </a>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
