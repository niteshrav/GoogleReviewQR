import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { getPublicBaseUrl } from "@backend/lib/env";
import { businessService, subscriptionPlanService } from "@backend/lib/services/index";
import {
  AdminBusinessesClient,
  type AdminBusinessListItem,
} from "@frontend/components/admin/admin-businesses-client";
import { Card } from "@frontend/components/ui/card";

export const dynamic = "force-dynamic";

export default async function AdminBusinessesPage() {
  const t = await getTranslations("dash");
  const admin = await getTranslations("admin");
  const publicBaseUrl = getPublicBaseUrl();
  let businesses: Awaited<ReturnType<typeof businessService.listBusinesses>> = [];
  let planOptions: Array<{ key: string; label: string }> = [];
  let loadError: string | null = null;

  try {
    const [listed, plans] = await Promise.all([
      businessService.listBusinesses(),
      subscriptionPlanService.listPlans().catch(() => []),
    ]);
    businesses = listed;
    planOptions = plans.map((plan) => ({
      key: plan.key,
      label:
        plan.priceInr === 0
          ? `${plan.name} (free)`
          : `${plan.name} ₹${plan.priceInr}/mo`,
    }));
  } catch (error) {
    console.error("[admin/businesses] failed to list businesses", error);
    loadError = t("loadBusinesses");
  }

  return (
    <div className="space-y-8">
      {loadError ? (
        <Card className="border-amber-200 bg-amber-50">
          <p className="text-sm font-semibold text-amber-900">{loadError}</p>
          <p className="mt-1 text-xs text-amber-800">
            {t("migrateShort")}
          </p>
        </Card>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-brand">{admin("adminLabel")}</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">{t("businessesTitle")}</h1>
          <p className="mt-2 text-sm text-muted">
            {t("businessesBody")}{" "}
            <Link href="/admin/plans" className="font-medium text-brand hover:underline">
              {t("managePlans")}
            </Link>
          </p>
        </div>
        <Link href="/admin" className="text-sm font-medium text-brand hover:underline">
          ← {t("backDashboard")}
        </Link>
      </div>

      {publicBaseUrl.includes("localhost") ? (
        <Card className="border-amber-200 bg-amber-50">
          <p className="text-sm text-amber-900">
            {t("phoneQr")}
          </p>
        </Card>
      ) : (
        <Card className="border-emerald-200 bg-emerald-50">
          <p className="text-sm text-emerald-900">
            {t("qrUses")}{" "}
            <code className="keep-ltr rounded bg-white px-1.5 py-0.5 text-xs">{publicBaseUrl}</code>.
          </p>
        </Card>
      )}

      <AdminBusinessesClient
        publicBaseUrl={publicBaseUrl}
        planOptions={planOptions}
        businesses={businesses.map((business) => ({
          id: business.id,
          name: business.name,
          slug: business.slug,
          ownerEmail: business.ownerEmail,
          ownerWhatsApp: business.ownerWhatsApp,
          ownerSmsPhone: business.ownerSmsPhone,
          googleReviewUrl: business.googleReviewUrl,
          justdialReviewUrl: business.justdialReviewUrl,
          logoUrl: business.logoUrl,
          tagline: business.tagline,
          isActive: business.isActive,
          plan: business.plan ?? "pilot",
          billingStatus:
            (business.billingStatus as AdminBusinessListItem["billingStatus"]) ?? "trial",
          setupFeePaid: business.setupFeePaid ?? false,
          lastWeeklyReportAt: business.lastWeeklyReportAt?.toISOString() ?? null,
        }))}
      />

      <Card className="border-dashed bg-slate-50/70">
        <p className="text-sm text-muted">
          Tip: After creating a business, download the QR PNG again (old QRs still point to the old
          URL). Public page:{" "}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">/r/[slug]</code>.
        </p>
      </Card>
    </div>
  );
}
