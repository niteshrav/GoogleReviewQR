"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ReactNode, useState } from "react";
import { useTranslations } from "next-intl";
import { AdminLogoutButton } from "@frontend/components/admin/admin-logout-button";
import { ProoflynLogo } from "@frontend/components/brand/prooflyn-logo";
import { LanguageSwitcher } from "@frontend/components/i18n/language-switcher";
import { DineProRestaurantPicker } from "@frontend/components/dinepro/dinepro-restaurant-picker";
import { stripLocalePrefix } from "@frontend/i18n/locales";
import { cn } from "@frontend/lib/cn";

const navItems = [
  { href: "/admin/dinepro", key: "overview" },
  { href: "/admin/dinepro/floor", key: "floor" },
  { href: "/admin/dinepro/tables", key: "tables" },
  { href: "/admin/dinepro/feedback", key: "feedback" },
  { href: "/admin/dinepro/issues", key: "issues" },
  { href: "/admin/dinepro/menu", key: "menu" },
  { href: "/admin/dinepro/analytics", key: "analytics" },
  { href: "/admin/dinepro/qr", key: "qr" },
  { href: "/admin/dinepro/setup", key: "setup" },
] as const;

type DineProShellProps = {
  children: ReactNode;
  restaurantName?: string;
};

export function DineProShell({ children, restaurantName }: DineProShellProps) {
  const pathname = stripLocalePrefix(usePathname() || "/");
  const t = useTranslations("dine");
  const common = useTranslations("common");
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background">
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-foreground/25 lg:hidden"
          aria-label={common("closeMenu")}
          onClick={() => setOpen(false)}
        />
      ) : null}

      <aside
        className={cn(
          "fixed inset-y-0 start-0 z-50 flex w-64 flex-col bg-navy text-white transition-transform lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full rtl:translate-x-full",
        )}
      >
        <div className="border-b border-white/10 bg-white px-4 py-3">
          <Link href="/admin/dinepro" aria-label={t("home")}>
            <ProoflynLogo variant="horizontal" tagline />
          </Link>
          <p className="mt-1 text-xs font-semibold tracking-wide text-brand">DinePro</p>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {navItems.map((item) => {
            const active =
              item.href === "/admin/dinepro"
                ? pathname === "/admin/dinepro"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center rounded-xl px-3 py-2.5 text-sm font-medium",
                  active ? "bg-brand text-white" : "text-white/70 hover:bg-white/10 hover:text-white",
                )}
              >
                {t(item.key)}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-white/10 p-3 space-y-1">
          <Link
            href="/admin"
            className="flex rounded-xl px-3 py-2 text-sm text-white/70 hover:bg-white/10"
          >
            {t("classicAdmin")}
          </Link>
          <AdminLogoutButton />
        </div>
      </aside>

      <div className="lg:ps-64">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-white/90 px-4 backdrop-blur">
          <button
            type="button"
            className="rounded-xl border border-border px-3 py-1.5 text-sm lg:hidden"
            onClick={() => setOpen(true)}
          >
            {t("menuButton")}
          </button>
          <div>
            <p className="text-sm font-semibold text-foreground">
              {restaurantName ?? t("dashboardFallback")}
            </p>
            <p className="text-xs text-muted">{t("story")}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSwitcher />
            <DineProRestaurantPicker />
            <Link href="/admin/dinepro/setup" className="text-sm font-medium text-brand">
              {t("setup")}
            </Link>
          </div>
        </header>
        <main className="p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
