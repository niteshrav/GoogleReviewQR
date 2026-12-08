import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";
import { CustomerFooter } from "@frontend/components/customer/customer-footer";
import { CustomerPageShell } from "@frontend/components/customer/customer-page-shell";
import { Button } from "@frontend/components/ui/button";
import { Card } from "@frontend/components/ui/card";

export default async function NotFoundPage() {
  const t = await getTranslations("review");
  return (
    <CustomerPageShell className="items-center justify-center text-center">
      <Card className="w-full">
        <div className="mx-auto flex justify-center">
          <ProoflynLogo variant="mark" markClassName="h-14 w-auto" />
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight">
          {t("unavailable")}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-muted sm:text-sm">{t("unavailableBody")}</p>
        <div className="mt-8">
          <Link href="/">
            <Button fullWidth size="lg">
              {t("goHome")}
            </Button>
          </Link>
        </div>
      </Card>
      <CustomerFooter />
    </CustomerPageShell>
  );
}
