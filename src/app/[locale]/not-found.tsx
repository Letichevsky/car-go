import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { ContactsProvider } from "@/components/site/ContactsProvider";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ThemeFromStorage } from "@/components/site/ThemeToggle";
import { ArrowRightIcon, ChatIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { contactsPath } from "@/data/routes";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getServices, getSettings } from "@/lib/content";

/**
 * Страница «такой страницы нет».
 *
 * Тупик — плохая страница: человек пришёл за услугой и упёрся в пустоту.
 * Поэтому здесь не только извинение, но и выходы: на главную, в контакты
 * и к четырём услугам — их список приходит из админки.
 *
 * Лежит внутри `[locale]`, поэтому у неё та же шапка, подвал и язык, что
 * у остальных страниц: `notFound()` из маршрутов попадает именно сюда.
 */
export default async function NotFound() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [allServices, { contacts }] = await Promise.all([
    getServices(locale as Locale),
    getSettings(locale as Locale),
  ]);
  // четырёх карточек хватает: это подсказка, а не каталог
  const services = allServices.slice(0, 4);

  // Свои провайдеры: содержимое 404 Next подставляет мимо дерева макета, и клиентские
  // куски (меню, переключатели, липкая панель) не видят ни переводы, ни контакты из layout
  return (
    <NextIntlClientProvider>
      <ContactsProvider value={contacts}>
        <SiteHeader />

        <main data-analytics-zone="not-found">
          <section className="mx-auto w-full max-w-7xl px-5 pt-10 pb-14 lg:px-14 lg:pt-16 lg:pb-20">
            <div className="flex max-w-[44rem] flex-col gap-6">
              <Reveal immediate from="left">
                <p className="text-action flex items-center gap-3 text-xs font-bold tracking-[0.12em] uppercase">
                  <span aria-hidden className="bg-action block h-0.5 w-6" />
                  404
                </p>
              </Reveal>

              <Reveal immediate from="left" delay={90}>
                <h1 className="text-[2.25rem] leading-[1.1] font-bold tracking-[-0.035em] text-balance lg:text-[3.5rem]">
                  {t("notFound.title")}
                </h1>
              </Reveal>

              <Reveal immediate from="left" delay={180}>
                <p className="text-text-secondary max-w-[34rem] text-lg leading-relaxed">
                  {t("notFound.text")}
                </p>
              </Reveal>

              <Reveal immediate from="up" delay={260}>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <Link
                    href="/"
                    className="rounded-control bg-action text-on-action hover:bg-action-hover inline-flex h-[3.25rem] items-center justify-center px-6 text-base font-bold transition-colors duration-200"
                  >
                    {t("notFound.home")}
                  </Link>
                  <Link
                    href={contactsPath(locale as Locale)}
                    className="rounded-control border-border-strong hover:border-info hover:text-info inline-flex h-[3.25rem] items-center justify-center border px-6 text-base font-semibold transition-colors duration-200"
                  >
                    {t("notFound.contacts")}
                  </Link>
                  <a
                    href={contacts.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-control border-border-strong hover:border-info hover:text-info inline-flex h-[3.25rem] items-center justify-center gap-2 border px-6 text-base font-semibold transition-colors duration-200"
                  >
                    <ChatIcon className="size-[1.125rem]" />
                    {t("actions.whatsappShort")}
                  </a>
                </div>
              </Reveal>
            </div>
          </section>

          {services.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-16 lg:px-14 lg:pb-20">
              <Reveal from="up">
                <h2 className="mb-6 text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
                  {t("notFound.services")}
                </h2>
              </Reveal>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {services.map((service, index) => {
                  const Icon = serviceIcon(service.icon);
                  return (
                    <Reveal key={service.id} from="up" delay={index * 60}>
                      <Link
                        href={`/${service.slug}`}
                        className="group border-border hover:border-info hover:shadow-card rounded-card flex h-full cursor-pointer flex-col justify-between gap-6 border p-5 transition duration-300 ease-out hover:-translate-y-1.5"
                      >
                        <Icon className="text-info size-7" />
                        <span className="flex items-center justify-between gap-3">
                          <span className="text-[1.0625rem] leading-snug font-bold">
                            {service.title}
                          </span>
                          <ArrowRightIcon className="text-info size-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                        </span>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          )}
        </main>

        <SiteFooter />
        <MobileActionBar />
        <ThemeFromStorage />
      </ContactsProvider>
    </NextIntlClientProvider>
  );
}
