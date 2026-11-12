import type { Locale } from "@/i18n/routing";

/**
 * Адреса страниц, которых нет в админке: они не контент, а часть устройства сайта.
 *
 * Здесь только статика, без обращения к базе, — этот файл читают и клиентские
 * компоненты (трекер аналитики, меню), а тянуть в браузер конфиг Payload нельзя.
 * Разрешение адресов услуг живёт в `src/lib/routes.ts` и работает уже с базой.
 */

/** Адрес страницы контактов по локалям */
export const contactsSlugs: Record<Locale, string> = {
  pt: "contactos",
  en: "contacts",
  ru: "contacts",
  uk: "contacts",
};

/** Адрес страницы «О компании» по локалям */
export const aboutSlugs: Record<Locale, string> = {
  pt: "sobre-nos",
  en: "about-us",
  ru: "about-us",
  uk: "about-us",
};

/** Страницы работ пока одни на все языки: фотографии и отдельно ролики */
export const worksSlug = "works";
export const videosSlug = "videos";

export function contactsPath(locale: Locale): string {
  return `/${contactsSlugs[locale]}`;
}

export function aboutPath(locale: Locale): string {
  return `/${aboutSlugs[locale]}`;
}
