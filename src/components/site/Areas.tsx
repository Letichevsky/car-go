import { getLocale, getTranslations } from "next-intl/server";
import { ArrowRightIcon, PinIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { contactsPath } from "@/data/routes";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getCities, getHome } from "@/lib/content";

/**
 * География. Отдельным блоком, потому что локальный поиск («mudanças Leiria»)
 * — половина трафика такого бизнеса, и города должны быть текстом на странице.
 * Список городов ведётся в админке.
 *
 * Заголовок у секции свой (`areas.heading`): `areas.title`, `all` и `note` делит с ней
 * страница контактов, и там блок остаётся прежним.
 */
export async function Areas() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [cities, home] = await Promise.all([getCities(), getHome(locale as Locale)]);
  const { areas } = home;

  return (
    <section id="areas" data-analytics-zone="areas" className="bg-surface border-border border-y">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14 lg:px-14 lg:py-16">
        <Reveal from="left">
          <div className="flex flex-col gap-3">
            <h2 className="text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
              {areas.heading}
            </h2>
            {areas.lead.map((paragraph) => (
              <p key={paragraph} className="text-text-muted text-[0.9375rem] leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </Reveal>

        <Reveal from="right" delay={100}>
          <div className="flex flex-col gap-4">
            <ul className="flex flex-wrap gap-2">
              {cities.map((city) => (
                <li
                  key={city}
                  className="rounded-control border-border-strong bg-bg inline-flex items-center gap-2 border px-3.5 py-2 text-[0.9375rem] font-semibold"
                >
                  <PinIcon className="text-info size-4 shrink-0" />
                  {city}
                </li>
              ))}
              <li className="rounded-control bg-action text-on-action inline-flex items-center px-3.5 py-2 text-[0.9375rem] font-bold">
                {areas.all}
              </li>
            </ul>
            <p className="text-text-muted text-[0.875rem] leading-relaxed">{areas.note}</p>

            <div className="border-border mt-2 flex flex-col gap-2 border-t pt-5">
              <p className="text-[1.0625rem] font-bold">{areas.otherCityTitle}</p>
              <p className="text-text-muted text-[0.9375rem] leading-relaxed">
                {areas.otherCityText}
              </p>
              <Link
                href={contactsPath(locale as Locale)}
                className="text-info hover:text-info-hover mt-1 inline-flex w-fit items-center gap-2 text-[0.9375rem] font-semibold transition duration-200"
              >
                {t("actions.calculate")}
                <ArrowRightIcon className="size-[1.0625rem]" />
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
