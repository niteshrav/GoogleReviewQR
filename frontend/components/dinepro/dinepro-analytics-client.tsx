"use client";

import { useTranslations } from "next-intl";

import { useCallback, useEffect, useState } from "react";
import { DineProShell } from "@frontend/components/dinepro/dinepro-shell";
import { Card } from "@frontend/components/ui/card";
import { StatCard } from "@frontend/components/ui/stat-card";
import { Loader } from "@frontend/components/ui/loader";
import { EmptyState } from "@frontend/components/ui/empty-state";

type Analytics = {
  range: string;
  sampleSize: number;
  metrics: {
    totalFeedback: number;
    averageOverall: number | null;
    averageFood: number | null;
    averageService: number | null;
    averageAmbience: number | null;
    averageWaitTime: number | null;
    issueCount: number;
    resolutionRate: number | null;
  };
  mostReportedIssues: Array<{ category: string; count: number }>;
  tableStats: Array<{ tableNumber: string; average: number; count: number }>;
  menuPerformance: Array<{ name: string; average: number; count: number }>;
  insights: string[];
};

export function DineProAnalyticsClient() {
  const t = useTranslations("dash");
  const [range, setRange] = useState("7d");
  const [data, setData] = useState<Analytics | null>(null);
  const [name, setName] = useState<string>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [c, a] = await Promise.all([
        fetch("/api/dinepro/context"),
        fetch(`/api/dinepro/analytics?range=${range}`),
      ]);
      const cj = await c.json();
      if (c.ok) setName(cj.business?.name);
      const aj = await a.json();
      if (!a.ok) throw new Error(aj.error ?? "Failed");
      setData(aj);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <DineProShell restaurantName={name}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">{t("analyticsTitle")}</h1>
          <p className="text-sm text-muted">{t("analyticsBody")}</p>
        </div>
        <select
          className="rounded-xl border border-border px-3 py-2 text-sm"
          value={range}
          onChange={(e) => setRange(e.target.value)}
        >
          <option value="today">{t("rangeToday")}</option>
          <option value="7d">{t("range7")}</option>
          <option value="30d">{t("range30")}</option>
        </select>
      </div>

      {loading ? <Loader /> : null}
      {error ? <EmptyState title={t("analyticsUnavailable")} description={error} /> : null}

      {data ? (
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={t("totalFeedback")} value={data.metrics.totalFeedback} />
            <StatCard
              label={t("overall")}
              value={data.metrics.averageOverall ?? "—"}
              hint={t("basedOn", { count: data.sampleSize })}
            />
            <StatCard label={t("openIssues")} value={data.metrics.issueCount} />
            <StatCard
              label={t("resolutionRate")}
              value={
                data.metrics.resolutionRate == null
                  ? "—"
                  : `${data.metrics.resolutionRate}%`
              }
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label={t("food")} value={data.metrics.averageFood ?? "—"} />
            <StatCard label={t("metricService")} value={data.metrics.averageService ?? "—"} />
            <StatCard label={t("ambience")} value={data.metrics.averageAmbience ?? "—"} />
            <StatCard label={t("waitTime")} value={data.metrics.averageWaitTime ?? "—"} />
          </div>

          <Card className="p-5">
            <h2 className="font-semibold">{t("insights")}</h2>
            {data.insights.length === 0 ? (
              <p className="mt-2 text-sm text-muted">{t("notEnough")}</p>
            ) : (
              <ul className="mt-3 list-disc space-y-1 ps-5 text-sm">
                {data.insights.map((insight) => (
                  <li key={insight}>{insight}</li>
                ))}
              </ul>
            )}
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-semibold">{t("mostIssues")}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {data.mostReportedIssues.map((i) => (
                  <li key={i.category} className="flex justify-between">
                    <span>{i.category}</span>
                    <span className="text-muted">{i.count}</span>
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5">
              <h2 className="font-semibold">{t("menuPerformance")}</h2>
              <ul className="mt-3 space-y-2 text-sm">
                {data.menuPerformance.length === 0 ? (
                  <li className="text-muted">{t("noMenuRatings")}</li>
                ) : (
                  data.menuPerformance.map((m) => (
                    <li key={m.name} className="flex justify-between">
                      <span>{m.name}</span>
                      <span>
                        {m.average} ★ <span className="text-muted">({m.count})</span>
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </Card>
          </div>
        </div>
      ) : null}
    </DineProShell>
  );
}
