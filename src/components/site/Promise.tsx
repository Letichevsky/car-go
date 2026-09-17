import { getLocale, getTranslations } from "next-intl/server";
import { ChatIcon, CheckIcon, PhoneIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { contactsPath } from "@/data/routes";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getHome, getSettings } from "@/lib/content";

/**
 * Главная мысль заказчика: клиенту не нужно ничего организовывать.
 * Отдельный блок, а не строчка в списке преимуществ, — это то, за чем к нему приходят.
 *
 * Главное действие — «Рассчитать переезд», как на первом экране. Красная кнопка
 * в блоке одна, поэтому WhatsApp и звонок здесь обведённые.
 */
export async function PromiseBlock() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [{ promise }, { contacts }] = await Promise.all([
    getHome(locale as Locale),
    getSettings(locale as Locale),
  ]);
  const { paragraphs, points } = promise;

  return (
    <section
      id="promise"
      data-analytics-zone="promise"
      className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-14 lg:py-16"
    >
      <Reveal from="up">
        <div className="border-border bg-surface rounded-card grid gap-8 border p-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:p-12">
          <div className="flex flex-col gap-4">
            <h2 className="text-[1.625rem] leading-tight font-bold tracking-[-0.035em] text-balance lg:text-[2.5rem]">
              {promise.title}
            </h2>
            <div className="flex flex-col gap-3">
              {paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-text-secondary text-[1.0625rem] leading-relaxed">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center gap-5">
            <ul className="flex flex-col gap-3">
              {points.map((point) => (
                <li key={point} className="flex items-start gap-3 text-[1.0625rem] leading-snug">
                  <CheckIcon className="text-info mt-1 size-5 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="flex flex-col gap-2.5">
              <Link
                href={contactsPath(locale as Locale)}
                className="rounded-control bg-action text-on-action hover:bg-action-hover inline-flex h-[3.25rem] items-center justify-center px-6 text-base font-bold transition-colors duration-200"
              >
                {t("actions.calculate")}
              </Link>
              <p className="text-text-muted text-[0.8125rem] leading-relaxed">{promise.hint}</p>
              <div className="flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={contacts.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-control border-border-strong hover:border-info hover:text-info inline-flex h-[3.25rem] items-center justify-center gap-2 border px-6 text-base font-semibold transition-colors duration-200 sm:flex-1"
                >
                  <ChatIcon className="size-[1.125rem]" />
                  {t("actions.whatsappShort")}
                </a>
                <a
                  href={contacts.phoneHref}
                  className="rounded-control border-border-strong hover:border-info hover:text-info inline-flex h-[3.25rem] items-center justify-center gap-2 border px-6 text-base font-semibold transition-colors duration-200 sm:flex-1"
                >
                  <PhoneIcon className="size-[1.125rem]" />
                  {t("actions.callNow")}
                </a>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
