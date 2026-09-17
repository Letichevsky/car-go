import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { AboutPage } from "@/components/pages/AboutPage";
import { CityPage } from "@/components/pages/CityPage";
import { ContactsPage } from "@/components/pages/ContactsPage";
import { ServicePage } from "@/components/pages/ServicePage";
import type { Locale } from "@/i18n/routing";
import { getAboutPage, getCity, getContactsPage, getService } from "@/lib/content";
import { allRouteParams, alternatesFor, resolveRoute, type PageRoute } from "@/lib/routes";

/**
 * Один маршрут на все локализованные страницы верхнего уровня.
 *
 * Адрес у каждой локали свой (`/pt/mudancas`, `/en/house-moves`), поэтому статическую
 * папку под каждую страницу завести нельзя — слаг разрешается по таблице адресов
 * (`src/lib/routes.ts`), а адреса услуг ведутся в админке. Всё, чего там нет, отдаёт 404.
 */
type PageParams = { locale: string; slug: string };

export function generateStaticParams() {
  return allRouteParams();
}

export async function generateMetadata({
  params,
}: {
  params: Promise<PageParams>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const route = await resolveRoute(locale as Locale, slug);
  if (!route) return {};

  const languages = await alternatesFor(route);

  const meta = await metaFor(route.kind, locale as Locale, slug);
  if (!meta) return {};

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${locale}/${slug}`, languages },
    openGraph: { title: meta.title, description: meta.description, locale, type: "website" },
  };
}

async function metaFor(kind: PageRoute["kind"], locale: Locale, slug: string) {
  if (kind === "contacts") {
    const { meta } = await getContactsPage(locale);
    return { title: meta.title, description: meta.description };
  }

  if (kind === "about") {
    const { meta } = await getAboutPage(locale);
    return { title: meta.title, description: meta.description };
  }

  const page = kind === "service" ? await getService(locale, slug) : await getCity(locale, slug);
  return page ? { title: page.metaTitle, description: page.metaDescription } : undefined;
}

export default async function LocalizedPage({ params }: { params: Promise<PageParams> }) {
  const { locale, slug } = await params;
  // локаль ставим до разбора адреса: если адреса нет, страницу 404 нужно
  // показать на языке, с которого человек пришёл, а не на языке по умолчанию
  setRequestLocale(locale as Locale);

  const route = await resolveRoute(locale as Locale, slug);
  if (!route) notFound();

  if (route.kind === "contacts") return <ContactsPage locale={locale as Locale} />;
  if (route.kind === "about") return <AboutPage locale={locale as Locale} />;
  if (route.kind === "city") return <CityPage locale={locale as Locale} slug={slug} />;

  return <ServicePage locale={locale as Locale} slug={slug} />;
}
