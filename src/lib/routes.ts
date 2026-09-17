import { contactsSlugs } from "@/data/routes";
import { routing, type Locale } from "@/i18n/routing";
import { getServiceRoutes } from "@/lib/content";

/**
 * Разрешение локализованных адресов верхнего уровня.
 *
 * Один динамический маршрут `/[locale]/[slug]` обслуживает и услуги, и контакты:
 * по слагу смотрим сюда и решаем, какой шаблон рисовать. Адреса услуг живут
 * в админке, поэтому функции асинхронные — они ходят в базу. Всё, чего здесь нет,
 * отдаёт 404.
 */
export type PageRoute = { kind: "service"; id: string; slug: string } | { kind: "contacts" };

export async function resolveRoute(locale: Locale, slug: string): Promise<PageRoute | undefined> {
  if (slug === contactsSlugs[locale]) return { kind: "contacts" };

  const routes = await getServiceRoutes();
  const match = routes.find((route) => route.slugs[locale] === slug);
  return match ? { kind: "service", id: match.id, slug } : undefined;
}

/** Все пары «локаль + слаг» для статической генерации */
export async function allRouteParams(): Promise<{ locale: Locale; slug: string }[]> {
  const routes = await getServiceRoutes();

  return routing.locales.flatMap((locale) => [
    { locale, slug: contactsSlugs[locale] },
    ...routes.map((route) => ({ locale, slug: route.slugs[locale] })),
  ]);
}

/** Адреса одной и той же страницы на всех языках — для hreflang */
export async function alternatesFor(route: PageRoute): Promise<Record<Locale, string>> {
  if (route.kind === "contacts") {
    return pathsByLocale((locale) => contactsSlugs[locale]);
  }

  const routes = await getServiceRoutes();
  const match = routes.find((item) => item.id === route.id);
  return pathsByLocale((locale) => match?.slugs[locale] ?? route.slug);
}

function pathsByLocale(slugFor: (locale: Locale) => string): Record<Locale, string> {
  return Object.fromEntries(
    routing.locales.map((locale) => [locale, `/${locale}/${slugFor(locale)}`]),
  ) as Record<Locale, string>;
}
