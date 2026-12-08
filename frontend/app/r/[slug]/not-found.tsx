import Link from "next/link";
import { getTranslations } from "next-intl/server";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";

export default async function ReviewNotFound() {
  const t = await getTranslations("review");
  const common = await getTranslations("common");
  return (
    <main className="relative min-h-[100dvh] bg-white text-[#0a2e50]">
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-lg flex-col items-center px-5 py-16 text-center sm:max-w-xl">
        <h1 className="text-3xl font-semibold tracking-tight">{t("unavailable")}</h1>
        <p className="mt-3 max-w-sm text-base leading-relaxed text-[#506070]">{t("unavailableBody")}</p>
        <Link
          href="/"
          className="customer-cta mt-8 flex items-center justify-center rounded-2xl bg-[#0a2e50] px-4 py-3 text-base font-semibold text-white"
        >
          {t("goHome")}
        </Link>
        <footer className="mt-auto flex flex-col items-center gap-2 pt-16 text-center">
          <p className="text-xs font-medium text-[#506070]">{common("poweredBy")}</p>
          <ProoflynLogo variant="stacked" tagline className="mx-auto" />
        </footer>
      </div>
    </main>
  );
}
