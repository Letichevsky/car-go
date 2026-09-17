import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";

/**
 * Ловушка для адресов глубже одного сегмента (`/ru/works/лишнее`, `/pt/a/b/c`).
 *
 * Без неё такой адрес не попадает ни в один маршрут и Next отдаёт свою
 * служебную страницу 404 на английском. Здесь же человек видит нашу
 * страницу «такой страницы нет» — на своём языке и с выходами дальше.
 */
export default async function CatchAllPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);
  notFound();
}
