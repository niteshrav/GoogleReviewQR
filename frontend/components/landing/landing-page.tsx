"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";
import { HeroArtwork } from "@frontend/components/landing/hero-artwork";
import { LanguageSwitcher } from "@frontend/components/i18n/language-switcher";
import { FadeIn } from "@frontend/components/motion/fade-in";
import {
  PricingSection,
  type PublicPlanCard,
} from "@frontend/components/landing/pricing-section";
import { Button } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";

function FaqItem({
  question,
  answer,
  open,
  onToggle,
}: {
  question: string;
  answer: string;
  open: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`rounded-2xl border transition-colors ${
        open ? "border-brand/25 bg-white shadow-[var(--shadow-sm)]" : "border-border bg-white"
      }`}
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
        aria-expanded={open}
      >
        <span className="text-sm font-semibold text-foreground sm:text-base">{question}</span>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold transition-colors ${
            open ? "bg-brand text-white" : "bg-brand-soft text-brand"
          }`}
          aria-hidden
        >
          {open ? "−" : "+"}
        </span>
      </button>
      {open ? (
        <div className="border-t border-border px-5 pb-5 pt-4 sm:px-6">
          <p className="max-w-3xl text-sm leading-relaxed text-muted sm:text-[15px]">{answer}</p>
        </div>
      ) : null}
    </div>
  );
}

function FaqSection() {
  const t = useTranslations("home");
  const faqs = t.raw("faqs") as { q: string; a: string }[];
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="border-t border-border bg-background py-20">
      <div className="mx-auto max-w-3xl px-5 sm:px-8">
        <FadeIn>
          <div className="text-center">
            <p className="text-sm font-semibold text-brand">{t("faqEyebrow")}</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("faqTitle")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-muted">{t("faqBody")}</p>
          </div>
        </FadeIn>

        <FadeIn delay={0.06}>
          <div className="mt-10 space-y-3">
            {faqs.map((item, index) => (
              <FaqItem
                key={item.q}
                question={item.q}
                answer={item.a}
                open={openIndex === index}
                onToggle={() => setOpenIndex((current) => (current === index ? null : index))}
              />
            ))}
          </div>
        </FadeIn>
      </div>
    </section>
  );
}

export function LandingPage({ plans = [] }: { plans?: PublicPlanCard[] }) {
  const locale = useLocale();
  const t = useTranslations("home");
  const nav = useTranslations("nav");
  const common = useTranslations("common");
  const features = t.raw("features") as { title: string; description: string }[];
  const steps = t.raw("steps") as { step: string; title: string; body: string }[];
  const benefits = t.raw("benefits") as { title: string; body: string }[];
  const dineItems = t.raw("dineItems") as { title: string; body: string }[];
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="bg-mesh min-h-[100dvh]">
      <header className="sticky top-0 z-40 glass pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-[4.5rem] max-w-6xl items-center justify-between px-4 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center overflow-visible py-1" aria-label={nav("home")}>
            <ProoflynLogo variant="horizontal" tagline />
          </Link>
          <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              {nav("features")}
            </a>
            <a href="#how" className="transition-colors hover:text-foreground">
              {nav("how")}
            </a>
            <a href="#pricing" className="transition-colors hover:text-foreground">
              {nav("pricing")}
            </a>
            <a href="#faq" className="transition-colors hover:text-foreground">
              {nav("faq")}
            </a>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border md:hidden"
              aria-label={mobileNavOpen ? common("closeMenu") : common("openMenu")}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? "✕" : "☰"}
            </button>
            <Link
              href="/admin"
              className="hidden rounded-xl px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-brand-soft hover:text-foreground sm:inline-flex"
            >
              {common("admin")}
            </Link>
            <Link href="/get-started?plan=core">
              <Button size="sm">{common("getStarted")}</Button>
            </Link>
          </div>
        </div>
        {mobileNavOpen ? (
          <nav className="border-t border-border bg-white/95 px-4 py-3 md:hidden">
            <ul className="space-y-1">
              {[
                { href: "#features", label: nav("features") },
                { href: "#how", label: nav("how") },
                { href: "#pricing", label: nav("pricing") },
                { href: "#faq", label: nav("faq") },
                { href: "/admin/login", label: nav("adminLogin") },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    className="flex min-h-[44px] items-center rounded-xl px-3 text-base font-medium text-foreground hover:bg-brand-soft"
                    onClick={() => setMobileNavOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
      </header>

      <main>
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,0.86fr)_minmax(0,1.14fr)] lg:gap-10">
          <FadeIn immediate>
            <p className="text-sm font-semibold tracking-[0.08em] text-navy">
              {t("eyebrow")} <span className="text-brand">Prooflyn</span>
            </p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              {t("heroTitle")}
              <span className="mt-1 block text-brand">{t("heroAccent")}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">{t("heroBody")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <Link href="/admin/login" className="w-full sm:w-auto">
                <Button size="lg" fullWidth className="sm:w-auto">
                  {t("openAdmin")}
                </Button>
              </Link>
              <a href="#how" className="w-full sm:w-auto">
                <Button size="lg" variant="outline" fullWidth className="sm:w-auto">
                  {t("seeHow")}
                </Button>
              </a>
            </div>
            <p className="mt-6 text-xs text-muted">{t("compliance")}</p>
          </FadeIn>

          <FadeIn immediate delay={0.1} className="relative">
            <div
              className="absolute -inset-6 rounded-[32px] opacity-70 blur-2xl"
              aria-hidden
              style={{
                background:
                  "radial-gradient(circle at 30% 20%, rgba(30,136,229,0.18), transparent 55%), radial-gradient(circle at 80% 80%, rgba(10,46,80,0.12), transparent 50%)",
              }}
            />
            {locale === "en" ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="/images/prooflyn-hero.jpg?v=prooflyn5"
                alt={t("heroAlt")}
                className="relative w-full origin-center scale-[1.06] rounded-[28px] border border-border bg-white object-contain shadow-[var(--shadow-lg)] sm:scale-110"
              />
            ) : (
              <HeroArtwork />
            )}
          </FadeIn>
        </section>

        <section id="features" className="border-t border-border bg-white py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <FadeIn>
              <p className="text-sm font-semibold text-brand">{t("featuresEyebrow")}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("featuresTitle")}</h2>
              <p className="mt-3 max-w-2xl text-muted">{t("featuresBody")}</p>
            </FadeIn>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map((feature, index) => (
                <FadeIn key={feature.title} delay={index * 0.05}>
                  <Card hover className="h-full">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-sm font-bold text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </div>
                    <h3 className="mt-4 text-base font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{feature.description}</p>
                  </Card>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <FadeIn>
              <p className="text-sm font-semibold text-brand">{t("benefitsEyebrow")}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("benefitsTitle")}</h2>
            </FadeIn>
            <div className="mt-10 grid gap-4 lg:grid-cols-3">
              {benefits.map((item, index) => (
                <FadeIn key={item.title} delay={index * 0.06}>
                  <Card className="h-full border-l-4 border-l-brand">
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{item.body}</p>
                  </Card>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="border-y border-border bg-white py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <FadeIn>
              <p className="text-sm font-semibold text-brand">{t("howEyebrow")}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("howTitle")}</h2>
            </FadeIn>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map((item, index) => (
                <FadeIn key={item.step} delay={index * 0.06}>
                  <Card className="h-full">
                    <p className="text-xs font-bold tracking-widest text-brand">{item.step}</p>
                    <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 text-sm text-muted">{item.body}</p>
                  </Card>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        <section id="dinepro" className="border-t border-border bg-[#f7fbff] py-20">
          <div className="mx-auto max-w-6xl px-5 sm:px-8">
            <FadeIn>
              <p className="text-sm font-semibold text-brand">{t("dineEyebrow")}</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">{t("dineTitle")}</h2>
              <p className="mt-3 max-w-2xl text-muted">{t("dineBody")}</p>
            </FadeIn>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {dineItems.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-white p-5 shadow-[var(--shadow-sm)]"
                >
                  <p className="font-semibold text-foreground">{item.title}</p>
                  <p className="mt-2 text-sm text-muted">{item.body}</p>
                </div>
              ))}
            </div>
            <div className="mt-8">
              <Link href="/get-started?plan=dinepro">
                <Button size="lg">{t("startDine")}</Button>
              </Link>
            </div>
          </div>
        </section>

        <PricingSection plans={plans} />

        <FaqSection />

        <section className="px-5 py-20 sm:px-8">
          <FadeIn>
            <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 rounded-2xl bg-navy px-8 py-10 text-white sm:px-12 sm:py-12 lg:flex-row lg:items-center">
              <div>
                <ProoflynLogo variant="horizontal" tone="inverse" tagline />
                <h2 className="mt-5 text-3xl font-semibold tracking-tight text-white">{t("ctaTitle")}</h2>
                <p className="mt-3 max-w-xl text-base leading-relaxed text-white/85">{t("ctaBody")}</p>
              </div>
              <Link
                href="/admin/login"
                className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-2xl px-5 py-3 text-base font-semibold transition-colors focus-ring"
                style={{ background: "#ffffff", color: "#0A2E50" }}
              >
                {t("launchAdmin")}
              </Link>
            </div>
          </FadeIn>
        </section>
      </main>

      <footer className="border-t border-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-4 px-5 py-10 sm:px-8 sm:py-12">
          <ProoflynLogo variant="horizontal" tagline />
          <p className="text-sm text-muted">{t("footerLine")}</p>
        </div>
        <div className="border-t border-border">
          <div className="mx-auto max-w-6xl px-5 py-4 sm:px-8">
            <p className="text-xs text-muted">
              © {new Date().getFullYear()} Commiters Prooflyn. {t("rights")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
