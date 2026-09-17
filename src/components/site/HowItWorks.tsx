import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getHome } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Шесть шагов переезда. Раскладка повторяет страницы услуг: линейка сверху,
 * под ней номер, заголовок и текст.
 *
 * Подсветка описана в globals.css: по умолчанию горит первый шаг, под курсором —
 * тот, на который навели. `Reveal` лежит внутри `li`, а не снаружи: внутри `ol`
 * могут быть только `li`, да и переход цвета не пережил бы инлайновый transition
 * появления.
 */
export async function HowItWorks() {
  const locale = await getLocale();
  const { how } = await getHome(locale as Locale);
  const steps = how.steps;

  return (
    <section id="how" data-analytics-zone="how" className="bg-surface border-border border-y">
      <div className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-14 lg:py-16">
        <Reveal from="up">
          <div className="mb-8 flex flex-col gap-2">
            <h2 className="text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
              {how.title}
            </h2>
            <p className="text-text-muted max-w-[38rem] text-[0.9375rem] leading-relaxed">
              {how.subtitle}
            </p>
          </div>
        </Reveal>

        <ol className="steps grid gap-8 sm:grid-cols-2 lg:grid-cols-3 lg:gap-12">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="border-border-strong h-full border-t-2 pt-5 transition-colors duration-300 ease-out"
            >
              <Reveal from="up" delay={index * 70} className="flex flex-col gap-3">
                <span className="steps-number text-text-muted text-sm font-semibold tabular-nums transition-colors duration-300 ease-out">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="text-xl font-bold">{step.title}</h3>
                <p className="text-text-secondary leading-relaxed">{step.text}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
