import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  // Картинки отдаём уже готовыми вариантами AVIF/WebP из public/photos:
  // рантайм-оптимизация хостинга нам не нужна и не тарифицируется.
  images: { unoptimized: true },
  // Плашка dev-режима садится ровно на липкую панель действий
  devIndicators: false,
};

// Payload оборачивает конфиг снаружи: ему нужно добавить свои серверные пакеты
// и правила сборки поверх того, что настроил next-intl
export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false });
