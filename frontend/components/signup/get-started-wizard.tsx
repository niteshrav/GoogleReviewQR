"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";
import { LanguageSwitcher } from "@frontend/components/i18n/language-switcher";
import { Alert } from "@frontend/components/ui/alert";
import { Button } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";
import { Input } from "@frontend/components/ui/input";

type PlanInfo = {
  key: string;
  name: string;
  tagline: string | null;
  priceInr: number;
  setupFeeInr: number;
  features: string[];
  dueNowInr: number;
};

type PaymentMethod = "cash" | "razorpay";

type RazorpaySuccessResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayCheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  notes?: Record<string, string>;
  theme?: { color?: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: { ondismiss?: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => { open: () => void };
  }
}

const steps = ["Register", "Payment method", "Pay", "Done"] as const;

async function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") {
    return false;
  }
  if (window.Razorpay) {
    return true;
  }

  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>('script[src*="checkout.razorpay.com"]');
    if (existing) {
      existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)));
      existing.addEventListener("error", () => resolve(false));
      if (window.Razorpay) {
        resolve(true);
      }
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function GetStartedWizard({ initialPlanKey }: { initialPlanKey: string }) {
  const t = useTranslations("signup");
  const common = useTranslations("common");
  const planLines = useTranslations("pricing").raw("lines") as Record<string, string>;
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<PlanInfo | null>(null);
  const [upiVpa, setUpiVpa] = useState("");
  const [razorpayEnabled, setRazorpayEnabled] = useState(false);
  const [loadingPlan, setLoadingPlan] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [ownerWhatsApp, setOwnerWhatsApp] = useState("");
  const [ownerSmsPhone, setOwnerSmsPhone] = useState("");
  const [googleReviewUrl, setGoogleReviewUrl] = useState("");
  const [password, setPassword] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);
  const [cashReceiptNote, setCashReceiptNote] = useState("");
  const [completedSlug, setCompletedSlug] = useState<string | null>(null);
  const [paidReference, setPaidReference] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingPlan(true);
      try {
        const response = await fetch(`/api/signup?plan=${encodeURIComponent(initialPlanKey)}`);
        const data = (await response.json()) as {
          plan?: PlanInfo;
          upiVpa?: string;
          razorpayEnabled?: boolean;
          error?: string;
        };
        if (!response.ok || !data.plan) {
          throw new Error(data.error ?? "Could not load plan");
        }
        if (!cancelled) {
          setPlan(data.plan);
          setUpiVpa(data.upiVpa ?? "");
          setRazorpayEnabled(Boolean(data.razorpayEnabled));
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not load plan");
        }
      } finally {
        if (!cancelled) {
          setLoadingPlan(false);
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [initialPlanKey]);

  const dueLabel = useMemo(() => {
    if (!plan) {
      return "";
    }
    if (plan.setupFeeInr === 0) {
      return t("dueFree", { due: plan.dueNowInr });
    }
    return t("duePaid", { due: plan.dueNowInr, setup: plan.setupFeeInr, monthly: plan.priceInr });
  }, [plan]);

  const registrationPayload = useMemo(
    () => ({
      planKey: plan?.key ?? initialPlanKey,
      name,
      slug,
      ownerEmail,
      ownerWhatsApp,
      ownerSmsPhone,
      googleReviewUrl: /^https?:\/\//i.test(googleReviewUrl.trim())
        ? googleReviewUrl.trim()
        : `https://${googleReviewUrl.trim()}`,
      password,
    }),
    [
      plan?.key,
      initialPlanKey,
      name,
      slug,
      ownerEmail,
      ownerWhatsApp,
      ownerSmsPhone,
      googleReviewUrl,
      password,
    ],
  );

  function isLikelyGoogleReviewUrl(raw: string): boolean {
    const value = raw.trim();
    if (!value) {
      return false;
    }
    const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;
    try {
      const parsed = new URL(withProtocol);
      if (parsed.protocol !== "https:") {
        return false;
      }
      const host = parsed.hostname.replace(/^www\./, "");
      return (
        host === "search.google.com" ||
        host === "maps.google.com" ||
        host === "google.com" ||
        host === "g.page" ||
        host === "maps.app.goo.gl" ||
        host === "goo.gl"
      );
    } catch {
      return false;
    }
  }

  function goNextFromRegister(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !slug.trim() || !ownerEmail.trim() || !googleReviewUrl.trim()) {
      setError("Fill all required registration fields.");
      return;
    }
    if (!isLikelyGoogleReviewUrl(googleReviewUrl)) {
      setError(
        "Enter a full Google review / Maps link (example: https://search.google.com/local/writereview?placeid=... or https://maps.app.goo.gl/...).",
      );
      return;
    }
    if (!ownerWhatsApp.trim() && !ownerSmsPhone.trim()) {
      setError("Provide WhatsApp or SMS phone.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    setStep(1);
  }

  function selectMethod(method: PaymentMethod) {
    if (method === "razorpay" && !razorpayEnabled) {
      setError(
        "Online payment is not configured yet. Add Razorpay keys to .env, or choose cash / offline.",
      );
      return;
    }
    setPaymentMethod(method);
    setError(null);
    setStep(2);
  }

  async function finalizeSignup(payload: Record<string, unknown>) {
    const response = await fetch("/api/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = (await response.json().catch(() => null)) as
      | {
          error?: string;
          business?: { slug: string };
          payment?: { reference?: string; status?: string };
        }
      | null;

    if (!response.ok) {
      throw new Error(data?.error ?? "Signup could not be completed");
    }

    setCompletedSlug(data?.business?.slug ?? slug);
    setPaidReference(data?.payment?.reference ?? null);
    setStep(3);
  }

  async function submitCashPayment(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await finalizeSignup({
        ...registrationPayload,
        paymentMethod: "cash",
        cashReceiptNote,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not record cash payment");
    } finally {
      setSubmitting(false);
    }
  }

  async function startRazorpayPayment() {
    if (!plan) {
      return;
    }
    setSubmitting(true);
    setError(null);

    try {
      const scriptOk = await loadRazorpayScript();
      if (!scriptOk || !window.Razorpay) {
        throw new Error("Could not load Razorpay checkout. Check your network and try again.");
      }

      const orderResponse = await fetch("/api/signup/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registrationPayload),
      });

      const orderData = (await orderResponse.json().catch(() => null)) as
        | {
            error?: string;
            orderId?: string;
            amountPaise?: number;
            currency?: string;
            keyId?: string;
            description?: string;
            prefill?: { name?: string; email?: string; contact?: string };
          }
        | null;

      if (!orderResponse.ok || !orderData?.orderId || !orderData.keyId || !orderData.amountPaise) {
        throw new Error(orderData?.error ?? "Could not create payment order");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency ?? "INR",
        name: "Prooflyn",
        description: orderData.description ?? `Prooflyn ${plan.name}`,
        order_id: orderData.orderId,
        prefill: orderData.prefill,
        notes: {
          planKey: plan.key,
          slug,
        },
        theme: { color: "#1e88e5" },
        handler: (response) => {
          void (async () => {
            try {
              await finalizeSignup({
                ...registrationPayload,
                paymentMethod: "razorpay",
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
              });
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Payment received but account setup failed. Contact support with your payment ID.",
              );
            } finally {
              setSubmitting(false);
            }
          })();
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
            setError("Payment was cancelled. You can try again when ready.");
          },
        },
      });

      rzp.open();
    } catch (err) {
      setSubmitting(false);
      setError(err instanceof Error ? err.message : "Could not start payment");
    }
  }

  if (loadingPlan) {
    return (
      <Card className="mx-auto max-w-lg">
        <p className="text-sm text-muted">{t("loadingPlan")}</p>
      </Card>
    );
  }

  if (!plan) {
    return (
      <Card className="mx-auto max-w-lg space-y-4">
        <Alert variant="error">{error ?? t("planMissing")}</Alert>
        <Link href="/#pricing" className="text-sm font-medium text-brand hover:underline">
          {t("backPricing")}
        </Link>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex justify-end">
        <LanguageSwitcher />
      </div>
      <div className="flex flex-wrap gap-2">
        {steps.map((label, index) => (
          <span
            key={label}
            className={`rounded-full px-3 py-1 text-xs font-semibold ${
              index === step
                ? "bg-brand text-white"
                : index < step
                  ? "bg-brand-soft text-brand"
                  : "bg-slate-100 text-muted"
            }`}
          >
            {index + 1}. {label}
          </span>
        ))}
      </div>

      <Card className="space-y-2">
        <p className="text-sm font-semibold text-brand">{t("selected")}</p>
        <h1 className="text-2xl font-semibold tracking-tight">
          {planLines[plan.name.trim().replaceAll(".", "")] ?? plan.name}
        </h1>
        {plan.tagline ? (
          <p className="text-sm text-muted">
            {planLines[plan.tagline.trim().replaceAll(".", "")] ?? plan.tagline}
          </p>
        ) : null}
        <p className="text-sm font-medium text-foreground">{t("payNow", { amount: dueLabel })}</p>
        {plan.setupFeeInr === 0 ? (
          <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            {t("freeSetup")}
          </p>
        ) : null}
      </Card>

      {error ? <Alert variant="error">{error}</Alert> : null}

      {step === 0 ? (
        <Card>
          <h2 className="text-lg font-semibold">{t("register")}</h2>
          <p className="mt-1 text-sm text-muted">{t("registerBody")}</p>
          <form onSubmit={goNextFromRegister} className="mt-5 space-y-4">
            <Input
              id="name"
              label={t("businessName")}
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <Input
              id="slug"
              label={t("slug")}
              required
              value={slug}
              onChange={(event) => setSlug(event.target.value.toLowerCase())}
              hint={t("slugHint")}
              placeholder="my-cafe"
            />
            <Input
              id="email"
              type="email"
              label={t("email")}
              required
              value={ownerEmail}
              onChange={(event) => setOwnerEmail(event.target.value)}
            />
            <Input
              id="whatsapp"
              label={t("whatsapp")}
              value={ownerWhatsApp}
              onChange={(event) => setOwnerWhatsApp(event.target.value)}
              placeholder="+9198…"
            />
            <Input
              id="sms"
              label={t("sms")}
              value={ownerSmsPhone}
              onChange={(event) => setOwnerSmsPhone(event.target.value)}
              placeholder="+9198…"
            />
            <Input
              id="google"
              label={t("googleUrl")}
              required
              value={googleReviewUrl}
              onChange={(event) => setGoogleReviewUrl(event.target.value)}
              placeholder="https://search.google.com/local/writereview?placeid=..."
              hint={t("googleHint")}
            />
            <Input
              id="password"
              type="password"
              label={t("password")}
              required
              showPasswordToggle
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              hint={t("passwordHint")}
            />
            <Button type="submit" fullWidth size="lg">
              {t("continue")}
            </Button>
          </form>
        </Card>
      ) : null}

      {step === 1 ? (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">{t("paymentOption")}</h2>
          <p className="text-sm text-muted">{t("amountDue", { amount: dueLabel })}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => selectMethod("razorpay")}
              className={`rounded-2xl border p-4 text-start transition ${
                razorpayEnabled
                  ? "border-border bg-white hover:border-brand hover:bg-brand-soft"
                  : "cursor-not-allowed border-dashed border-border bg-slate-50 opacity-70"
              }`}
            >
              <p className="font-semibold">{t("payOnline")}</p>
              <p className="mt-1 text-sm text-muted">{t("payOnlineBody")}</p>
              {!razorpayEnabled ? (
                <p className="mt-2 text-xs font-medium text-amber-700">{t("gatewayMissing")}</p>
              ) : null}
            </button>
            <button
              type="button"
              onClick={() => selectMethod("cash")}
              className="rounded-2xl border border-border bg-white p-4 text-start transition hover:border-brand hover:bg-brand-soft"
            >
              <p className="font-semibold">{t("cash")}</p>
              <p className="mt-1 text-sm text-muted">{t("cashBody")}</p>
            </button>
          </div>
          <Button type="button" variant="outline" onClick={() => setStep(0)}>
            {common("back")}
          </Button>
        </Card>
      ) : null}

      {step === 2 && paymentMethod === "razorpay" ? (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold">{t("secureTitle")}</h2>
          <p className="text-sm text-muted">{t("paySecureBody", { amount: dueLabel })}</p>
          <ul className="space-y-1 text-sm text-muted">
            <li>• {t("supports")}</li>
            <li>• {t("otpBank")}</li>
            <li>• {t("createdAfter")}</li>
          </ul>
          {upiVpa ? (
            <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-muted">
              {t("upiFallback", { vpa: upiVpa })}
            </p>
          ) : null}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" variant="outline" onClick={() => setStep(1)} disabled={submitting}>
              {common("back")}
            </Button>
            <Button
              type="button"
              loading={submitting}
              fullWidth
              className="sm:flex-1"
              onClick={() => void startRazorpayPayment()}
            >
              {submitting ? t("openingPay") : t("payCta", { amount: plan.dueNowInr })}
            </Button>
          </div>
        </Card>
      ) : null}

      {step === 2 && paymentMethod === "cash" ? (
        <Card>
          <h2 className="text-lg font-semibold">{t("cashTitle")}</h2>
          <p className="mt-1 text-sm text-muted">{t("cashMethod", { amount: dueLabel })}</p>
          <form onSubmit={submitCashPayment} className="mt-5 space-y-4">
            <Input
              id="cash-note"
              label={t("receipt")}
              required
              value={cashReceiptNote}
              onChange={(event) => setCashReceiptNote(event.target.value)}
              hint={t("receiptHint")}
            />
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button type="button" variant="outline" onClick={() => setStep(1)}>
                {common("back")}
              </Button>
              <Button type="submit" loading={submitting} fullWidth className="sm:flex-1">
                {t("record")}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      {step === 3 ? (
        <Card className="space-y-4">
          <h2 className="text-lg font-semibold text-success">
            {paymentMethod === "razorpay" ? t("verified") : t("recorded")}
          </h2>
          <p className="text-sm text-muted">
            {t("accountReady", { plan: plan.name })}
            {completedSlug ? ` ${t("forSlug", { slug: completedSlug })}` : ""}. {t("sessionNote")}
          </p>
          <ul className="space-y-1 text-sm text-muted">
            <li>• {t("bulletCreated")}</li>
            <li>• {t("planAssigned", { plan: plan.name })}</li>
            <li>• {paymentMethod === "cash" ? t("billingCash") : t("billingPaid")}</li>
            {paidReference ? <li>• {t("reference", { ref: paidReference })}</li> : null}
          </ul>
          <Button
            type="button"
            size="lg"
            fullWidth
            onClick={() => {
              router.push("/admin");
              router.refresh();
            }}
          >
            {t("openDashboard")}
          </Button>
          <p className="text-xs text-muted">
            {t("laterLogin")}{" "}
            <Link href="/admin/login" className="keep-ltr text-brand hover:underline">
              /admin/login
            </Link>
          </p>
        </Card>
      ) : null}
    </div>
  );
}

export function GetStartedShell({ children }: { children: React.ReactNode }) {
  const t = useTranslations("signup");
  const nav = useTranslations("nav");
  return (
    <div className="bg-mesh min-h-[100dvh]">
      <header className="border-b border-border bg-white/90">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-5">
          <Link href="/" aria-label={nav("home")}>
            <ProoflynLogo variant="horizontal" tagline />
          </Link>
          <Link href="/#pricing" className="text-sm font-medium text-muted hover:text-foreground">
            {t("allPlans")}
          </Link>
        </div>
      </header>
      <main className="px-5 py-10">{children}</main>
    </div>
  );
}
