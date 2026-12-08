"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { DineProShell } from "@frontend/components/dinepro/dinepro-shell";
import { Card } from "@frontend/components/ui/card";
import { EmptyState } from "@frontend/components/ui/empty-state";
import { StatCard } from "@frontend/components/ui/stat-card";
import { Loader } from "@frontend/components/ui/loader";
import Link from "next/link";

type OverviewData = {
  totals: {
    feedbackToday: number;
    averageRating: number | null;
    averageRatingSample: number;
    activeTables: number;
    openIssues: number;
  };
  recentIssues: Array<{
    id: string;
    summary: string;
    category: string;
    severity: string;
    createdAt: string;
    table: { tableNumber: string };
  }>;
};

type ContextData = {
  business: { id: string; name: string; slug: string } | null;
  isPlatform: boolean;
};

export function DineProOverviewClient() {
  const t = useTranslations("dash");
  const nav = useTranslations("dine");
  const [ctx, setCtx] = useState<ContextData | null>(null);
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [cRes, oRes] = await Promise.all([
        fetch("/api/dinepro/context"),
        fetch("/api/dinepro/overview"),
      ]);
      const cJson = await cRes.json();
      if (!cRes.ok) throw new Error(cJson.error ?? "Context failed");
      setCtx(cJson);

      if (oRes.ok) {
        setData(await oRes.json());
      } else {
        const oJson = await oRes.json();
        setError(oJson.error ?? "Overview failed");
        setData(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <DineProShell restaurantName={ctx?.business?.name}>
      {loading ? <Loader /> : null}
      {error ? (
        <EmptyState
          title={t("notReady")}
          description={error}
          action={
            <Link href="/admin/dinepro/setup" className="text-sm font-medium text-brand">
              {t("openSetup")}
            </Link>
          }
        />
      ) : null}

      {data ? (
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-semibold">{t("today")}</h1>
            <p className="text-sm text-muted">{t("todayBody")}</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={t("feedbackToday")} value={String(data.totals.feedbackToday)} />
            <StatCard
              label={t("averageRating")}
              value={
                data.totals.averageRating == null
                  ? "—"
                  : `${data.totals.averageRating}/5`
              }
              hint={
                data.totals.averageRatingSample
                  ? t("basedOn", { count: data.totals.averageRatingSample })
                  : t("noResponses")
              }
            />
            <StatCard label={t("activeTables")} value={String(data.totals.activeTables)} />
            <StatCard label={t("openIssues")} value={String(data.totals.openIssues)} />
          </div>

          <Card className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold">{t("recentIssues")}</h2>
              <Link href="/admin/dinepro/issues" className="text-sm text-brand">
                {t("viewAll")}
              </Link>
            </div>
            {data.recentIssues.length === 0 ? (
              <p className="text-sm text-muted">{t("noOpenIssues")}</p>
            ) : (
              <ul className="space-y-2">
                {data.recentIssues.map((issue) => (
                  <li
                    key={issue.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border px-3 py-2 text-sm"
                  >
                    <span>
                      {t("tableLine", { number: issue.table.tableNumber })} · {issue.summary}
                    </span>
                    <span className="text-xs text-muted">
                      {issue.severity} · {issue.category}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/admin/dinepro/floor"
              className="rounded-2xl border border-border bg-white p-5 shadow-[var(--shadow-sm)] hover:border-brand"
            >
              <p className="font-semibold">{nav("floor")}</p>
              <p className="mt-1 text-sm text-muted">{t("floorCard")}</p>
            </Link>
            <Link
              href="/admin/dinepro/qr"
              className="rounded-2xl border border-border bg-white p-5 shadow-[var(--shadow-sm)] hover:border-brand"
            >
              <p className="font-semibold">{nav("qr")}</p>
              <p className="mt-1 text-sm text-muted">{t("qrCard")}</p>
            </Link>
          </div>
        </div>
      ) : null}
    </DineProShell>
  );
}
