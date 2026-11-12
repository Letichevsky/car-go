"use client";

import { useTranslations } from "next-intl";

/**
 * Скелетон галереи на время перехода. Повторяет страницу один в один: тот же
 * контейнер, те же отступы, а заголовок и подзаголовок — настоящие, из
 * переводов. Поэтому, когда страница готова, верх не сдвигается ни на пиксель,
 * а плашки на месте кадров просто сменяются кадрами.
 *
 * Компонент клиентский намеренно: у `loading.tsx` нет параметров маршрута, и
 * серверный перевод взял бы язык из заголовков запроса — Next счёл бы обе
 * галереи динамическими и перестал собирать их заранее. Клиентский берёт язык
 * и строки у провайдера, который уже стоит в макете.
 *
 * Пропорции плашек — повторяющийся ряд из тех, что реально встречаются у наших
 * снимков и роликов (вертикальный телефонный кадр, 4:3, широкий).
 */
const photoRatios = ["3 / 4", "4 / 3", "3 / 4", "4 / 3", "4 / 3", "3 / 4", "1 / 1", "4 / 3"];
const videoRatios = [
  "9 / 16",
  "16 / 9",
  "9 / 16",
  "9 / 16",
  "16 / 9",
  "9 / 16",
  "16 / 9",
  "9 / 16",
];

function Tiles({ ratios, count }: { ratios: string[]; count: number }) {
  return (
    <div className="columns-2 gap-2 sm:columns-3 lg:columns-4 lg:gap-3 [&>*]:mb-2 lg:[&>*]:mb-3">
      {Array.from({ length: count }, (_, index) => (
        <div
          key={index}
          className="bg-surface-strong break-inside-avoid motion-safe:animate-pulse"
          style={{
            aspectRatio: ratios[index % ratios.length],
            animationDelay: `${(index % 6) * 90}ms`,
          }}
        />
      ))}
    </div>
  );
}

export function GallerySkeleton({ kind }: { kind: "photos" | "videos" }) {
  const t = useTranslations();
  const namespace = kind === "photos" ? "works" : "videos";

  return (
    <main aria-busy className="mx-auto w-full max-w-7xl px-5 pb-20 lg:px-14">
      <div className="flex flex-col gap-3 py-10 lg:py-14">
        <h1 className="text-[2rem] font-bold tracking-[-0.035em] lg:text-5xl">
          {t(`${namespace}.title`)}
        </h1>
        <p className="text-text-secondary max-w-[42rem] text-lg leading-relaxed">
          {t(`${namespace}.subtitle`)}
        </p>
      </div>

      {kind === "photos" ? (
        <Tiles ratios={photoRatios} count={16} />
      ) : (
        <>
          {/* оглавление разделов: плашки высотой как настоящие */}
          <div className="mb-4 flex flex-wrap gap-2">
            {[11, 8, 10, 12, 9, 13, 9].map((width, index) => (
              <span
                key={index}
                className="bg-surface-strong rounded-control h-[2.125rem] motion-safe:animate-pulse"
                style={{ width: `${width}rem` }}
              />
            ))}
          </div>
          <div className="pt-10 lg:pt-14">
            <div className="mb-5 flex items-end justify-between">
              <span className="bg-surface-strong h-9 w-72 max-w-full rounded-md motion-safe:animate-pulse lg:h-10" />
            </div>
            <Tiles ratios={videoRatios} count={8} />
          </div>
        </>
      )}
    </main>
  );
}
