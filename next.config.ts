import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const DEMO_MODE = process.env.DEMO_MODE === "1";

const nextConfig: NextConfig = {
  // Картинки отдаём уже готовыми вариантами AVIF/WebP из public/photos:
  // рантайм-оптимизация хостинга нам не нужна и не тарифицируется.
  images: { unoptimized: true },
  // Плашка dev-режима садится ровно на липкую панель действий
  devIndicators: false,
  ...(DEMO_MODE
    ? {
        // демо: файл базы едет вместе с функциями (см. src/demo.ts)
        outputFileTracingIncludes: { "/**": ["./demo/car-go.db"] },
        // демо: файлы медиатеки лежат в public/uploads и раздаются как статика,
        // мимо Payload — функциям не нужно таскать в себе сотню мегабайт
        async rewrites() {
          return {
            beforeFiles: [
              { source: "/api/media/file/:file", destination: "/uploads/:file" },
              { source: "/api/videos/file/:file", destination: "/uploads/video/:file" },
            ],
            afterFiles: [],
            fallback: [],
          };
        },
        async headers() {
          return [
            {
              source: "/:path*",
              headers: [
                // копия не должна попасть в поиск вместо настоящего сайта
                { key: "X-Robots-Tag", value: "noindex, nofollow" },
                // встраивать демо можно только в портфолио разработчика
                {
                  key: "Content-Security-Policy",
                  value:
                    "frame-ancestors 'self' https://letichevsky.com https://www.letichevsky.com http://localhost:*",
                },
              ],
            },
          ];
        },
      }
    : {}),
};

// Payload оборачивает конфиг снаружи: ему нужно добавить свои серверные пакеты
// и правила сборки поверх того, что настроил next-intl
export default withPayload(withNextIntl(nextConfig), { devBundleServerPackages: false });
