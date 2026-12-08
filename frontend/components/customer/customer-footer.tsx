import { getTranslations } from "next-intl/server";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";

type CustomerFooterProps = {
  className?: string;
};

export async function CustomerFooter({ className = "" }: CustomerFooterProps) {
  const t = await getTranslations("common");

  return (
    <footer className={`mt-auto flex flex-col items-center gap-2 pt-8 text-center text-xs text-muted ${className}`}>
      <ProoflynLogo variant="wordmark" tagline className="text-[13px]" />
      <p>
        {t("poweredBy")}{" "}
        <a
          href="https://commiters.com"
          className="font-medium text-brand hover:underline"
          target="_blank"
          rel="noopener noreferrer"
        >
          Commiters
        </a>
      </p>
    </footer>
  );
}
