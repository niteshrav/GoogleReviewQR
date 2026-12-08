import type { NextConfig } from "next";
import path from "path";
import createNextIntlPlugin from "next-intl/plugin";
import { loadRootEnv } from "../backend/lib/load-root-env";

loadRootEnv();

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  eslint: {
    // Monorepo: deps live at repo root; skip ESLint during Vercel builds.
    ignoreDuringBuilds: true,
  },
  experimental: {
    externalDir: true,
  },
  outputFileTracingRoot: path.join(__dirname, ".."),
};

export default withNextIntl(nextConfig);
