"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import { useTranslations } from "next-intl";
import { AdminLogoutButton } from "@frontend/components/admin/admin-logout-button";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";
import { LanguageSwitcher } from "@frontend/components/i18n/language-switcher";
import { stripLocalePrefix } from "@frontend/i18n/locales";
import { cn } from "@frontend/lib/cn";

const navItems = [
  { href: "/admin", key: "dashboard" },
  { href: "/admin/businesses", key: "businesses" },
  { href: "/admin/plans", key: "plans" },
  { href: "/admin/dinepro", key: "dinepro" },
] as const;

type AdminShellProps = {
  children: ReactNode;
};

export function AdminShell({ children }: AdminShellProps) {
  const pathname = stripLocalePrefix(usePathname() || "/");
  const t = useTranslations("admin");
  const common = useTranslations("common");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (pathname.startsWith("/admin/dinepro")) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-background">
      {sidebarOpen ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/25 lg:hidden"
          aria-label={common("closeMenu")}
          onClick={() => setSidebarOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-64 flex-col bg-navy text-white transition-transform duration-200 lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
      >
        <div className="border-b border-white/10 bg-white px-4 py-3">
          <Link href="/admin" className="flex items-center overflow-visible" aria-label={t("navHome")}>
            <ProoflynLogo variant="horizontal" tagline />
          </Link>
        </div>

        <nav className="flex-1 space-y-0.5 p-3">
          {navItems.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <Link
            href="/"
            className="flex items-center rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10 hover:text-white"
          >
            {t("publicSite")}
          </Link>
        </div>
      </aside>

      <div className="lg:ps-64">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-white/90 px-4 backdrop-blur-sm sm:px-6">
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border lg:hidden"
            onClick={() => setSidebarOpen(true)}
            aria-label={common("openMenu")}
          >
            ☰
          </button>

          <ProoflynLogo variant="horizontal" tagline className="lg:hidden" />

          <p className="hidden text-sm text-muted lg:block">
            {pathname.startsWith("/admin/businesses")
              ? t("businessesQr")
              : pathname.startsWith("/admin/plans")
                ? t("subscriptionPlans")
                : t("adminLabel")}
          </p>

          <div className="ms-auto flex items-center gap-2">
            <LanguageSwitcher />
            <span className="hidden text-sm text-muted sm:inline">{t("adminLabel")}</span>
            <AdminLogoutButton />
          </div>
        </header>

        <div className="px-4 py-6 sm:px-6 lg:px-8">{children}</div>
      </div>
    </div>
  );
}
