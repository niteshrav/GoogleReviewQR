"use client";

import { useTranslations } from "next-intl";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { DineProShell } from "@frontend/components/dinepro/dinepro-shell";
import { Button } from "@frontend/components/ui/button";
import { Input } from "@frontend/components/ui/input";
import { Card } from "@frontend/components/ui/card";

type Floor = { id: string; name: string; slug: string };
type Branch = { id: string; name: string; slug: string; floors: Floor[] };
type Table = { id: string; tableNumber: string; slug: string; floorId: string; branchId: string };

const selectClass =
  "w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-[var(--ring)]";

/** Next free numbers for `prefix` on a floor, skipping table numbers / slugs already taken. */
function planTables(prefix: string, count: number, floorId: string, branchId: string, tables: Table[]) {
  const pre = prefix.trim().toUpperCase();
  const onFloor = tables.filter((t) => t.floorId === floorId);
  const usedNumbers = new Set(onFloor.map((t) => t.tableNumber.toUpperCase()));
  const usedSlugs = new Set(tables.filter((t) => t.branchId === branchId).map((t) => t.slug));
  let n = 0;
  for (const t of onFloor) {
    const upper = t.tableNumber.toUpperCase();
    if (!upper.startsWith(pre)) continue;
    const rest = upper.slice(pre.length);
    if (/^\d+$/.test(rest)) n = Math.max(n, Number(rest));
  }

  const planned: Array<{ tableNumber: string; slug: string }> = [];
  while (planned.length < count && n < 999) {
    n += 1;
    const tableNumber = `${pre}${String(n).padStart(2, "0")}`;
    const slug = (pre ? tableNumber : `t${tableNumber}`).toLowerCase();
    if (usedNumbers.has(tableNumber) || usedSlugs.has(slug)) continue;
    planned.push({ tableNumber, slug });
  }
  return planned;
}

export function DineProSetupClient() {
  const t = useTranslations("dash");
  const common = useTranslations("common");
  const [businessName, setBusinessName] = useState("");
  const [branches, setBranches] = useState<Branch[]>([]);
  const [tables, setTables] = useState<Table[]>([]);
  const [branchId, setBranchId] = useState("");
  const [floorId, setFloorId] = useState("");
  const [branchName, setBranchName] = useState("Main");
  const [floorName, setFloorName] = useState("Ground Floor");
  const [tablePrefix, setTablePrefix] = useState("");
  const [tableCount, setTableCount] = useState("10");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async (select?: { branchId?: string; floorId?: string }) => {
    const [cRes, tRes] = await Promise.all([
      fetch("/api/dinepro/context"),
      fetch("/api/dinepro/tables?includeInactive=1"),
    ]);
    const cJson = await cRes.json();
    setLoaded(true);
    if (!cRes.ok) {
      setError(cJson.error ?? t("loadRestaurant"));
      return;
    }
    const nextBranches: Branch[] = cJson.branches ?? [];
    setBusinessName(cJson.business?.name ?? "");
    setBranches(nextBranches);
    if (tRes.ok) setTables(((await tRes.json()).tables ?? []) as Table[]);

    setBranchId((current) => {
      const wanted = select?.branchId ?? current;
      return nextBranches.some((b) => b.id === wanted) ? wanted : (nextBranches[0]?.id ?? "");
    });
    if (select?.floorId) setFloorId(select.floorId);
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const branch = branches.find((b) => b.id === branchId);
  const floors = branch?.floors ?? [];

  useEffect(() => {
    if (!floors.some((f) => f.id === floorId)) setFloorId(floors[0]?.id ?? "");
  }, [floors, floorId]);

  const count = Math.min(50, Math.max(1, Number(tableCount) || 1));
  const planned = useMemo(
    () => (floorId && branchId ? planTables(tablePrefix, count, floorId, branchId, tables) : []),
    [tablePrefix, count, floorId, branchId, tables],
  );
  const tablesOnFloor = tables.filter((t) => t.floorId === floorId).length;

  async function post(url: string, body: unknown) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? t("requestFailed"));
    return json;
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError(null);
    setMessage(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setBusy(false);
    }
  }

  function addBranch(e: FormEvent) {
    e.preventDefault();
    void run(async () => {
      const json = await post("/api/dinepro/branches", { name: branchName });
      setMessage(`Branch “${json.branch.name}” added`);
      await refresh({ branchId: json.branch.id });
    });
  }

  function addFloor(e: FormEvent) {
    e.preventDefault();
    if (!branchId) return setError(t("addBranchFirst"));
    void run(async () => {
      const json = await post("/api/dinepro/floors", { branchId, name: floorName });
      setMessage(`Floor “${json.floor.name}” added`);
      await refresh({ branchId, floorId: json.floor.id });
    });
  }

  function addTables(e: FormEvent) {
    e.preventDefault();
    if (!floorId) return setError(t("addFloorFirst"));
    void run(async () => {
      let created = 0;
      try {
        for (const row of planned) {
          await post("/api/dinepro/tables", { floorId, tableNumber: row.tableNumber, slug: row.slug });
          created += 1;
        }
      } finally {
        await refresh();
      }
      const range =
        planned.length > 1
          ? `${planned[0]?.tableNumber}–${planned[planned.length - 1]?.tableNumber}`
          : `${planned[0]?.tableNumber ?? ""}`;
      setMessage(t("tablesReady", { count: created, range }));
    });
  }

  return (
    <DineProShell restaurantName={businessName || undefined}>
      <h1 className="text-2xl font-semibold">{t("setupTitle")}</h1>
      <p className="mt-1 text-sm text-muted">{t("setupBody")}</p>

      {error ? <p className="mt-4 text-sm text-error">{error}</p> : null}
      {message ? <p className="mt-4 text-sm text-success">{message}</p> : null}

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">{t("stepRestaurant")}</h2>
          <p className="text-sm text-muted">
            {businessName ? (
              t("settingUp", { name: businessName })
            ) : loaded ? (
              t("noRestaurant")
            ) : (
              common("loading")
            )}
          </p>
        </Card>

        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">{t("stepBranch")}</h2>
          {branches.length > 0 ? (
            <select
              className={selectClass}
              value={branchId}
              onChange={(e) => setBranchId(e.target.value)}
              aria-label={t("branchAria")}
            >
              {branches.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          ) : null}
          <form onSubmit={addBranch} className="flex gap-2">
            <Input
              value={branchName}
              onChange={(e) => setBranchName(e.target.value)}
              required
              aria-label={t("newBranch")}
            />
            <Button type="submit" variant="outline" disabled={busy || !businessName}>
              {t("addBranch")}
            </Button>
          </form>
        </Card>

        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">{t("stepFloor")}</h2>
          {floors.length > 0 ? (
            <select
              className={selectClass}
              value={floorId}
              onChange={(e) => setFloorId(e.target.value)}
              aria-label={t("floorAria")}
            >
              {floors.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          ) : (
            <p className="text-sm text-muted">
              {branchId ? t("noFloors") : t("addBranchFirst")}
            </p>
          )}
          <form onSubmit={addFloor} className="flex gap-2">
            <Input
              value={floorName}
              onChange={(e) => setFloorName(e.target.value)}
              required
              aria-label={t("newFloor")}
            />
            <Button type="submit" variant="outline" disabled={busy || !branchId}>
              {t("addFloor")}
            </Button>
          </form>
        </Card>

        <Card className="space-y-3 p-5">
          <h2 className="font-semibold">{t("stepTables")}</h2>
          <p className="text-sm text-muted">
            {floorId ? t("tablesOnFloor", { count: tablesOnFloor }) : t("pickFloor")}
          </p>
          <form onSubmit={addTables} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <Input
                label={t("prefix")}
                value={tablePrefix}
                maxLength={4}
                onChange={(e) => setTablePrefix(e.target.value.replace(/[^a-zA-Z]/g, ""))}
                placeholder="e.g. R"
              />
              <Input
                label={t("howMany")}
                type="number"
                min={1}
                max={50}
                value={tableCount}
                onChange={(e) => setTableCount(e.target.value)}
              />
            </div>
            {planned.length > 0 ? (
              <p className="text-xs text-muted">
                {t("willCreate", {
                  range:
                    planned.length > 1
                      ? `${planned[0].tableNumber}–${planned[planned.length - 1].tableNumber}`
                      : planned[0].tableNumber,
                })}
              </p>
            ) : null}
            <Button type="submit" disabled={busy || !floorId || planned.length === 0}>
              {busy ? t("creating") : t("createTables")}
            </Button>
          </form>
        </Card>

        <Card className="space-y-3 p-5 lg:col-span-2">
          <h2 className="font-semibold">{t("stepReady")}</h2>
          <p className="text-sm text-muted">{t("readyBody")}</p>
          <div className="flex flex-wrap gap-2">
            <a href="/admin/dinepro/qr">
              <Button type="button">{t("openQr")}</Button>
            </a>
            <a href="/admin/dinepro/floor">
              <Button type="button" variant="outline">
                {t("openFloor")}
              </Button>
            </a>
          </div>
        </Card>
      </div>
    </DineProShell>
  );
}
