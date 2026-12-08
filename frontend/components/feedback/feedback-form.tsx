"use client";

import { FormEvent, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyTextButton } from "@frontend/components/feedback/copy-text-button";
import { StarRating } from "@frontend/components/feedback/star-rating";
import { GoogleReviewButton } from "@frontend/components/google-review-button";
import { JustdialReviewLink } from "@frontend/components/justdial-review-link";
import { Alert } from "@frontend/components/ui/alert";
import { Button } from "@frontend/components/ui/button";
import { Input } from "@frontend/components/ui/input";
import { Textarea } from "@frontend/components/ui/textarea";

type FeedbackFormProps = {
  businessSlug: string;
  businessName: string;
  googleReviewUrl: string;
  justdialReviewUrl?: string | null;
};

export function FeedbackForm({
  businessSlug,
  businessName,
  googleReviewUrl,
  justdialReviewUrl,
}: FeedbackFormProps) {
  const t = useTranslations("feedback");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [website, setWebsite] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (rating < 1) {
      setError(t("needRating"));
      return;
    }

    setLoading(true);
    setError(null);

    const response = await fetch("/api/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        businessSlug,
        rating,
        comment,
        customerName,
        customerPhone,
        honeypot: website,
      }),
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(data?.error ?? t("submitFailed"));
      setLoading(false);
      return;
    }

    setSubmitted(true);
    setLoading(false);
  }

  const hasComment = comment.trim().length > 0;

  const errorAlert = error ? <Alert variant="error">{error}</Alert> : null;

  if (submitted) {
    return (
      <section className="rounded-2xl border border-[#e3eef8] bg-white p-6 text-[#0a2e50] shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-2xl text-secondary">
          ✓
        </div>
        <h2 className="mt-4 text-center text-xl font-semibold tracking-tight">
          {t("thanksTitle")}
        </h2>
        <p className="mt-2 text-center text-sm text-[#506070]">{t("thanksBody", { name: businessName })}</p>
        <div className="mt-6 space-y-3">
          <GoogleReviewButton
            businessSlug={businessSlug}
            googleReviewUrl={googleReviewUrl}
            label={t("alsoGoogle")}
            className="customer-cta flex items-center justify-center rounded-2xl bg-[#0a2e50] px-4 py-3 text-base font-semibold text-white shadow-sm hover:bg-[#1565c0]"
          />
          <JustdialReviewLink
            justdialReviewUrl={justdialReviewUrl}
            label={t("alsoJustdial")}
          />
        </div>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-[#e3eef8] bg-white p-5 text-[#0a2e50] shadow-sm sm:p-6"
    >
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold tracking-tight text-[#0a2e50] break-words">
          {t("title")}
        </h1>
        <p className="text-sm leading-relaxed text-[#506070] break-words">{t("note", { name: businessName })}</p>
        <p className="text-sm leading-relaxed text-[#506070] break-words">{t("privacy")}</p>
      </header>

      <label className="mt-6 block text-sm font-medium">{t("howToday")}</label>
      <div className="mt-3">
        <StarRating value={rating} onChange={setRating} />
      </div>

      <div className="mt-6">
        <Textarea
          id="comment"
          name="comment"
          label={t("whatKnow")}
          rows={4}
          maxLength={1000}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          className="text-base"
          placeholder={t("placeholder")}
          hint={`${comment.length}/1000`}
        />
        {hasComment ? (
          <div className="mt-3 space-y-2">
            {errorAlert}
            <div className="flex flex-wrap gap-2">
              <CopyTextButton text={comment} />
              <Button
                type="submit"
                loading={loading}
                disabled={rating < 1}
                className="min-h-[48px] min-w-[12rem] flex-1 rounded-2xl !bg-[#0a2e50] text-base font-semibold hover:!bg-[#1565c0]"
              >
                {loading ? t("saving") : t("saveSend")}
              </Button>
            </div>
            {rating < 1 ? (
              <p className="text-xs text-muted">{t("pickStars")}</p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div className="mt-6">
        <Input
          id="customerName"
          name="customerName"
          type="text"
          autoComplete="name"
          label={t("name")}
          value={customerName}
          onChange={(event) => setCustomerName(event.target.value)}
          className="text-base"
          placeholder={t("yourName")}
          maxLength={80}
        />
      </div>

      <div className="mt-6">
        <Input
          id="customerPhone"
          name="customerPhone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          label={t("phone")}
          value={customerPhone}
          onChange={(event) => setCustomerPhone(event.target.value)}
          className="text-base"
          placeholder="+91 98765 43210"
          hint={t("phoneHint")}
        />
      </div>

      <input
        type="text"
        name="website"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />

      {!hasComment && error ? <div className="mt-3">{errorAlert}</div> : null}

      <Button
        type="submit"
        loading={loading}
        fullWidth
        size="lg"
        className="mt-6 min-h-[48px] w-full rounded-2xl !bg-[#0a2e50] text-base font-semibold hover:!bg-[#1565c0]"
      >
        {loading ? t("sending") : t("send")}
      </Button>

      <div className="mt-4">
        <GoogleReviewButton
          businessSlug={businessSlug}
          googleReviewUrl={googleReviewUrl}
          className="customer-cta block rounded-2xl border border-[#d7e3f0] bg-white px-4 py-3 text-center text-base font-semibold text-[#0a2e50] shadow-sm hover:bg-[#e3f2fd]"
          label={t("googleShare")}
        />
      </div>
    </form>
  );
}
