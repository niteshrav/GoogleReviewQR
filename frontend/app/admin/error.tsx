"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";

type AdminErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AdminError({ error, reset }: AdminErrorProps) {
  const t = useTranslations("dash");
  const admin = useTranslations("admin");
  useEffect(() => {
    console.error("[admin] page error", error);
  }, [error]);

  return (
    <div className="mx-auto max-w-lg py-10">
      <Card>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand">{admin("adminLabel")}</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{t("pageError")}</h1>
        <p className="mt-3 text-sm text-muted">{t("pageErrorBody")}</p>
        {error.digest ? (
          <p className="mt-3 text-xs text-muted">{t("errorDigest", { digest: error.digest })}</p>
        ) : null}
        <div className="mt-6">
          <Button type="button" onClick={reset}>
            {t("tryAgain")}
          </Button>
        </div>
      </Card>
    </div>
  );
}
