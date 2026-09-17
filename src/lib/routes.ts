import { aboutSlugs, contactsSlugs } from "@/data/routes";
import { routing, type Locale } from "@/i18n/routing";
import { getCityRoutes, getServiceRoutes } from "@/lib/content";

/**
 * Разрешение локализованных адресов верхнего уровня.
 *
 * Один динамический маршрут `/[locale]/[slug]` обслуживает услуги, города, контакты
 * и страницу о компании:
 * по слагу смотрим сюда и решаем, какой шаблон рисовать. Адреса услуг и городов живут
 * в админке, поэтому функции асинхронные — они ходят в базу. Всё, чего здесь нет,
 * отдаёт 404.
 *
 * Порядок проверки — свои адреса, услуги, города: если два адреса совпадут, выиграет
 * услуга. Совпадение означает опечатку в админке, и лучше показать услугу, чем
 * страницу города, куда никто не вёл ссылок.
 */
export type PageRoute =
  | { kind: "service"; id: string; slug: string }
  | { kind: "city"; id: string; slug: string }
  | { kind: "contacts" }
  | { kind: "about" };

export async function resolveRoute(locale: Locale, slug: string): Promise<PageRoute | undefined> {
  if (slug === contactsSlugs[locale]) return { kind: "contacts" };
  if (slug === aboutSlugs[locale]) return { kind: "about" };

  const [services, cities] = await Promise.all([getServiceRoutes(), getCityRoutes()]);

  const service = services.find((route) => route.slugs[locale] === slug);
  if (service) return { kind: "service", id: service.id, slug };

  const city = cities.find((route) => route.slugs[locale] === slug);
  return city ? { kind: "city", id: city.id, slug } : undefined;
}

/** Все пары «локаль + слаг» для статической генерации */
export async function allRouteParams(): Promise<{ locale: Locale; slug: string }[]> {
  const [services, cities] = await Promise.all([getServiceRoutes(), getCityRoutes()]);

  return routing.locales.flatMap((locale) => [
    { locale, slug: contactsSlugs[locale] },
    { locale, slug: aboutSlugs[locale] },
    ...services.map((route) => ({ locale, slug: route.slugs[locale] })),
    ...cities.map((route) => ({ locale, slug: route.slugs[locale] })),
  ]);
}

/** Адреса одной и той же страницы на всех языках — для hreflang */
export async function alternatesFor(route: PageRoute): Promise<Record<Locale, string>> {
  if (route.kind === "contacts") {
    return pathsByLocale((locale) => contactsSlugs[locale]);
  }

  if (route.kind === "about") {
    return pathsByLocale((locale) => aboutSlugs[locale]);
  }

  const routes = route.kind === "service" ? await getServiceRoutes() : await getCityRoutes();
  const match = routes.find((item) => item.id === route.id);
  return pathsByLocale((locale) => match?.slugs[locale] ?? route.slug);
}

function pathsByLocale(slugFor: (locale: Locale) => string): Record<Locale, string> {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, `/${locale}/${slugFor(locale)}`]),
  ) as Record<Locale, string>;
}
