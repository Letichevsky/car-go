import { getLocale, getTranslations } from "next-intl/server";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import { MobileMenu } from "@/components/site/MobileMenu";
import { ServicesNav } from "@/components/site/ServicesNav";
import { StickyHeader } from "@/components/site/StickyHeader";
import { Link } from "@/i18n/navigation";
import { ThemeToggle } from "@/components/site/ThemeToggle";
import { PhoneIcon } from "@/components/ui/icons";
import { HomeLink } from "@/components/ui/HomeLink";
import { LogoMark } from "@/components/ui/LogoMark";
import { PhoneText } from "@/components/ui/PhoneText";
import { aboutPath, contactsPath } from "@/data/routes";
import type { Locale } from "@/i18n/routing";
import { getServices, getSettings } from "@/lib/content";

/**
 * Шапка серверная: список услуг она берёт из админки и раздаёт его
 * клиентским меню — выпадающему списку и панели на телефоне.
 */
export async function SiteHeader() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [services, { contacts }] = await Promise.all([
    getServices(locale as Locale),
    getSettings(locale as Locale),
  ]);

  return (
    <StickyHeader>
      <header
        data-analytics-zone="header"
        className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-3 lg:px-14"
      >
        <HomeLink className="flex shrink-0 items-center">
          <LogoMark />
        </HomeLink>

        <nav className="text-text-secondary hidden items-center gap-5 text-[0.9375rem] font-medium lg:flex xl:gap-6">
          {/* У «Услуг» свой пункт: по наведению раскрывается список направлений */}
          <ServicesNav items={services} />

          {[
            { href: "/#works", label: t("nav.works") },
            { href: "/#how", label: t("nav.how") },
            { href: "/#faq", label: t("nav.faq") },
            { href: aboutPath(locale as Locale), label: t("nav.about") },
            { href: contactsPath(locale as Locale), label: t("nav.contacts") },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-text whitespace-nowrap transition-colors duration-200"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {/* На телефоне язык, тема и меню живут в панели за бургером */}
          <div className="hidden shrink-0 items-center gap-3 lg:flex">
            <LocaleSwitcher />
            <ThemeToggle />
            <a
              href={contacts.phoneHref}
              className="rounded-control border-border-strong hover:border-info hover:text-info hidden h-11 items-center gap-2 border px-4 text-sm leading-none font-semibold whitespace-nowrap transition-colors duration-200 xl:inline-flex"
            >
              <PhoneIcon className="size-4 shrink-0" />
              <PhoneText />
            </a>
          </div>
          <MobileMenu services={services} />
        </div>
      </header>
    </StickyHeader>
  );
}
