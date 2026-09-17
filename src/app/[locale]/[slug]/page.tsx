import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { ContactsPage } from "@/components/pages/ContactsPage";
import { ServicePage } from "@/components/pages/ServicePage";
import type { Locale } from "@/i18n/routing";
import { getService } from "@/lib/content";
import { allRouteParams, alternatesFor, resolveRoute } from "@/lib/routes";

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

  const meta =
    route.kind === "contacts"
      ? await contactsMeta(locale)
      : await serviceMeta(locale as Locale, slug);
  if (!meta) return {};

  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: `/${locale}/${slug}`, languages },
    openGraph: { title: meta.title, description: meta.description, locale, type: "website" },
  };
}

async function contactsMeta(locale: string) {
  const t = await getTranslations({ locale, namespace: "contactsPage" });
  return { title: t("metaTitle"), description: t("metaDescription") };
}

async function serviceMeta(locale: Locale, slug: string) {
  const service = await getService(locale, slug);
  return service ? { title: service.metaTitle, description: service.metaDescription } : undefined;
}

export default async function LocalizedPage({ params }: { params: Promise<PageParams> }) {
  const { locale, slug } = await params;
  // локаль ставим до разбора адреса: если адреса нет, страницу 404 нужно
  // показать на языке, с которого человек пришёл, а не на языке по умолчанию
  setRequestLocale(locale as Locale);

  const route = await resolveRoute(locale as Locale, slug);
  if (!route) notFound();

  return route.kind === "contacts" ? (
    <ContactsPage locale={locale as Locale} />
  ) : (
    <ServicePage locale={locale as Locale} slug={slug} />
  );
}
