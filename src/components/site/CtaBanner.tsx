import { getLocale, getTranslations } from "next-intl/server";
import { LeadForm } from "@/components/site/LeadForm";
import { ChatIcon, PhoneIcon } from "@/components/ui/icons";
import { PhoneText } from "@/components/ui/PhoneText";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/i18n/routing";
import { getHome, getSettings } from "@/lib/content";

/**
 * Красная плашка — единственное место, где действие занимает весь блок.
 * Та же плашка стоит внизу страниц услуг, поэтому её тексты общие для всех страниц.
 */
export async function CtaBanner() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [{ cta }, { contacts }] = await Promise.all([
    getHome(locale as Locale),
    getSettings(locale as Locale),
  ]);
  const paragraphs = cta.paragraphs;

  return (
    <section
      id="contacts"
      data-analytics-zone="cta"
      className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16"
    >
      <Reveal from="up">
        <div className="bg-action text-on-action rounded-card flex flex-col gap-8 p-8 lg:flex-row lg:items-center lg:justify-between lg:p-12">
          <div className="flex flex-col gap-2 lg:max-w-[24rem]">
            <h2 className="text-[1.75rem] leading-tight font-bold tracking-[-0.03em] lg:text-3xl">
              {cta.title}
            </h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph} className="text-on-action/85 text-base">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="flex w-full flex-col gap-3 lg:w-[32rem]">
            <LeadForm tone="onAction" buttonLabel={t("actions.calculate")} hint={cta.hint} />
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <a
                href={contacts.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-control border-on-action/40 hover:bg-on-action/10 inline-flex h-[3.25rem] items-center justify-center gap-2 border text-base font-semibold transition-colors duration-200 sm:flex-1"
              >
                <ChatIcon className="size-[1.125rem]" />
                {t("actions.whatsappShort")}
              </a>
              <a
                href={contacts.phoneHref}
                className="rounded-control border-on-action/40 hover:bg-on-action/10 inline-flex h-[3.25rem] items-center justify-center gap-2 border text-base font-semibold transition-colors duration-200 sm:flex-1"
              >
                <PhoneIcon className="size-[1.125rem]" />
                <PhoneText />
              </a>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
