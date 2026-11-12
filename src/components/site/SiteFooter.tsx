import { getLocale, getTranslations } from "next-intl/server";
import { EngineeredBy } from "@/components/site/EngineeredBy";
import { LocaleSwitcher } from "@/components/site/LocaleSwitcher";
import { Link } from "@/i18n/navigation";
import { HomeLink } from "@/components/ui/HomeLink";
import { LogoMark } from "@/components/ui/LogoMark";
import { PhoneText } from "@/components/ui/PhoneText";
import { aboutPath, contactsPath } from "@/data/routes";
import type { Locale } from "@/i18n/routing";
import { getContactsPage, getServices, getSettings } from "@/lib/content";

export async function SiteFooter() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [services, settings, contactsPage] = await Promise.all([
    getServices(locale as Locale),
    getSettings(locale as Locale),
    getContactsPage(locale as Locale),
  ]);
  const { contacts, company } = settings;
  // Сайт запускается под Новый год — с 2027-го, чтобы через пару недель год в подвале
  // не устарел. Страницы статические: год берётся при сборке, дальше растёт сам
  const year = Math.max(new Date().getFullYear(), 2027);

  // реквизитов может ещё не быть — пустые поля в подвал не выходят
  const details = [
    company.legalName,
    company.taxId && `NIF ${company.taxId}`,
    company.address,
  ].filter(Boolean);

  return (
    <footer data-analytics-zone="footer" className="border-border border-t">
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[1.2fr_1fr_0.8fr_0.8fr] lg:gap-10 lg:px-14">
        <div className="flex flex-col gap-2">
          <HomeLink className="flex w-fit items-center">
            <LogoMark className="h-16" />
          </HomeLink>
          <p className="text-text-muted max-w-[26rem] text-[0.9375rem]">{settings.tagline}</p>
        </div>

        {/* Ссылки на все услуги: и человеку удобнее, и поисковик видит структуру сайта */}
        <nav className="flex flex-col gap-2 text-[0.9375rem]">
          <span className="text-text-muted text-[0.8125rem] tracking-wide uppercase">
            {t("services.title")}
          </span>
          {services.map((service) => (
            <Link
              key={service.id}
              href={`/${service.slug}`}
              className="text-text-secondary hover:text-info transition-colors duration-200"
            >
              {service.title}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-2 text-[0.9375rem]">
          <span className="text-text-muted text-[0.8125rem] tracking-wide uppercase">
            {t("nav.contacts")}
          </span>
          <a href={contacts.phoneHref} className="hover:text-info font-semibold">
            <PhoneText />
          </a>
          <a
            href={contacts.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-secondary hover:text-info transition-colors duration-200"
          >
            {t("actions.whatsappShort")}
          </a>
          {/* Telegram может быть не заполнен в админке — тогда строки нет */}
          {contacts.telegram && (
            <a
              href={contacts.telegramHref}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-secondary hover:text-info transition-colors duration-200"
            >
              {contacts.telegram}
            </a>
          )}
          <Link
            href={contactsPath(locale as Locale)}
            className="text-text-secondary hover:text-info transition-colors duration-200"
          >
            {contactsPage.title}
          </Link>
          <Link
            href={aboutPath(locale as Locale)}
            className="text-text-secondary hover:text-info transition-colors duration-200"
          >
            {t("nav.about")}
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <span className="text-text-muted text-[0.8125rem] tracking-wide uppercase">
            {t("footer.language")}
          </span>
          <LocaleSwitcher />
          <p className="text-text-muted text-[0.8125rem]">
            © {year} {company.name} {t("footer.rights")}
          </p>
        </div>
      </div>

      {details.length > 0 && (
        <p className="text-text-muted mx-auto w-full max-w-7xl px-5 pb-8 text-[0.8125rem] lg:px-14">
          {details.join(" · ")}
        </p>
      )}

      <EngineeredBy />
    </footer>
  );
}
