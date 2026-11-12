import { setRequestLocale } from "next-intl/server";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import type { Locale } from "@/i18n/routing";

/**
 * Общий каркас фотографий и роликов. Шапка, подвал и нижняя панель живут здесь,
 * а не в каждой странице: при переходе между галереями они остаются на месте,
 * а вместо содержимого сразу встаёт скелетон (`loading.tsx` рядом со страницей).
 * Если бы шапка была внутри страницы, скелетон заменял бы и её — страница
 * мигнула бы целиком.
 */
export default async function GalleryLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
      <MobileActionBar />
    </>
  );
}
