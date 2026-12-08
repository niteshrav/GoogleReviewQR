"use client";

import { FormEvent, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { CopyTextButton } from "@frontend/components/feedback/copy-text-button";
import { StarRating } from "@frontend/components/feedback/star-rating";
import { Button } from "@frontend/components/ui/button";
import { Textarea } from "@frontend/components/ui/textarea";
import { GoogleReviewButton } from "@frontend/components/google-review-button";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";

const ISSUE_TAGS = [
  { key: "foodQuality", value: "Food quality" },
  { key: "foodTemp", value: "Food temperature" },
  { key: "waiting", value: "Waiting time" },
  { key: "service", value: "Service" },
  { key: "cleanliness", value: "Cleanliness" },
  { key: "billing", value: "Billing" },
  { key: "staff", value: "Staff" },
  { key: "ambience", value: "Ambience" },
  { key: "other", value: "Other" },
] as const;

type MenuItem = { id: string; name: string; category: string | null };

type DineGuestFormProps = {
  restaurant: { name: string; slug: string; googleReviewUrl: string; logoUrl?: string | null };
  branch: { name: string; slug: string };
  table: { number: string; slug: string };
  menuItems: MenuItem[];
};

export function DineGuestForm({ restaurant, branch, table, menuItems }: DineGuestFormProps) {
  const t = useTranslations("dine");
  const common = useTranslations("common");
  const [food, setFood] = useState(0);
  const [service, setService] = useState(0);
  const [ambience, setAmbience] = useState(0);
  const [waitTime, setWaitTime] = useState(0);
  const [overall, setOverall] = useState(0);
  const [comment, setComment] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [menuItemId, setMenuItemId] = useState("");
  const [menuItemRating, setMenuItemRating] = useState(0);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const canSubmit = overall >= 1 && !submitting;

  const categories = useMemo(
    () =>
      [
        { label: t("food"), value: food, set: setFood },
        { label: t("service"), value: service, set: setService },
        { label: t("ambience"), value: ambience, set: setAmbience },
        { label: t("wait"), value: waitTime, set: setWaitTime },
        { label: t("overall"), value: overall, set: setOverall, required: true },
      ] as const,
    [food, service, ambience, waitTime, overall],
  );

  function toggleTag(tag: string) {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/dine/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          restaurantSlug: restaurant.slug,
          branchSlug: branch.slug,
          tableSlug: table.slug,
          foodRating: food || null,
          serviceRating: service || null,
          ambienceRating: ambience || null,
          waitTimeRating: waitTime || null,
          overallRating: overall,
          comment: comment || null,
          issueTags: tags,
          menuItemId: menuItemId || null,
          menuItemRating: menuItemId && menuItemRating ? menuItemRating : null,
          website: honeypot,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? t("submitFailed"));
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : t("submitFailed"));
    } finally {
      setSubmitting(false);
    }
  }

  const errorMessage = error ? <p className="text-sm text-error">{error}</p> : null;

  if (done) {
    return (
      <div className="space-y-6 text-center">
        <ProoflynLogo variant="horizontal" tagline className="mx-auto justify-center" />
        <h1 className="text-2xl font-semibold text-foreground">{t("thankYou")}</h1>
        <p className="text-muted">{t("thanksBody", { table: table.number, name: restaurant.name })}</p>
        <GoogleReviewButton
          businessSlug={restaurant.slug}
          googleReviewUrl={restaurant.googleReviewUrl}
        />
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="text-center">
        <ProoflynLogo variant="horizontal" tagline className="mx-auto justify-center" />
        <p className="mt-3 text-lg font-semibold text-foreground">{restaurant.name}</p>
        <p className="text-sm text-muted">
          {t("tableLine", { branch: branch.name, table: table.number })}
        </p>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">{t("experience")}</h1>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <div key={cat.label} className="rounded-2xl border border-border bg-white p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-semibold tracking-wide text-navy">{cat.label}</p>
              {"required" in cat && cat.required ? (
                <span className="text-[10px] uppercase text-muted">{common("required")}</span>
              ) : null}
            </div>
            <StarRating value={cat.value} onChange={cat.set} />
          </div>
        ))}
      </div>

      <div>
        <label className="text-sm font-medium text-foreground">{t("tellUs")}</label>
        <Textarea
          className="mt-2"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t("commentPlaceholder")}
          maxLength={1000}
          rows={3}
        />
        {comment.trim() ? (
          <div className="mt-3 space-y-2">
            {errorMessage}
            <div className="flex flex-wrap gap-2">
              <CopyTextButton text={comment} />
              <Button type="submit" disabled={!canSubmit} className="min-h-[44px] min-w-[12rem] flex-1">
                {submitting ? t("saving") : t("saveSend")}
              </Button>
            </div>
            {overall < 1 ? (
              <p className="text-xs text-muted">
                {t("rateOverall")}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <div>
        <p className="text-sm font-medium">{t("issueTags")}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {ISSUE_TAGS.map((tag) => {
            const active = tags.includes(tag.value);
            return (
              <button
                key={tag.value}
                type="button"
                onClick={() => toggleTag(tag.value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-medium ${
                  active
                    ? "border-brand bg-brand-soft text-brand"
                    : "border-border bg-white text-muted"
                }`}
              >
                {t(`tags.${tag.key}`)}
              </button>
            );
          })}
        </div>
      </div>

      {menuItems.length > 0 ? (
        <div className="rounded-2xl border border-border bg-white p-4 space-y-3">
          <p className="text-sm font-medium">{t("ordered")}</p>
          <select
            className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-sm"
            value={menuItemId}
            onChange={(e) => setMenuItemId(e.target.value)}
          >
            <option value="">{t("skip")}</option>
            {menuItems.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
          {menuItemId ? (
            <div>
              <p className="mb-2 text-xs font-semibold text-navy">{t("itemRating")}</p>
              <StarRating value={menuItemRating} onChange={setMenuItemRating} />
            </div>
          ) : null}
        </div>
      ) : null}

      <input
        type="text"
        name="website"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        className="hidden"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden
      />

      {comment.trim() ? null : errorMessage}

      <Button type="submit" fullWidth size="lg" disabled={!canSubmit}>
        {submitting ? t("sending") : t("submit")}
      </Button>
    </form>
  );
}
