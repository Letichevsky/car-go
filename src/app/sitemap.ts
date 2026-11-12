import type { MetadataRoute } from "next";
import { routing, type Locale } from "@/i18n/routing";
import { aboutSlugs, contactsSlugs, videosSlug, worksSlug } from "@/data/routes";
import { getCityRoutes, getServiceRoutes } from "@/lib/content";
import { siteUrl } from "@/lib/site";

/**
 * Карта сайта: каждая страница на каждом из четырёх языков, с перекрёстными hreflang.
 * Адреса локализованы, поэтому путь считается функцией от локали, а не константой;
 * адреса услуг приходят из админки.
 */
type Entry = { path: (locale: Locale) => string; priority: number };

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, cities] = await Promise.all([getServiceRoutes(), getCityRoutes()]);

  const pages: Entry[] = [
    { path: () => "", priority: 1 },
    { path: (locale) => `/${contactsSlugs[locale]}`, priority: 0.7 },
    { path: (locale) => `/${aboutSlugs[locale]}`, priority: 0.6 },
    { path: () => `/${worksSlug}`, priority: 0.6 },
    { path: () => `/${videosSlug}`, priority: 0.5 },
    ...services.map((service) => ({
      path: (locale: Locale) => `/${service.slugs[locale]}`,
      priority: 0.8,
    })),
    // страницы городов — под локальный поиск, вес как у услуг
    ...cities.map((city) => ({
      path: (locale: Locale) => `/${city.slugs[locale]}`,
      priority: 0.8,
    })),
  ];

  return routing.locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${siteUrl}/${locale}${page.path(locale)}`,
      changeFrequency: "monthly" as const,
      priority: page.priority,
      alternates: {
        languages: Object.fromEntries(
          routing.locales.map((item) => [item, `${siteUrl}/${item}${page.path(item)}`]),
        ),
      },
    })),
  );
}
