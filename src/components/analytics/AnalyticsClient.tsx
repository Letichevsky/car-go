"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { contactsSlugs, videosSlug, worksSlug } from "@/data/routes";
import { pushEvent, zoneOf, type PageType } from "@/lib/analytics";

/**
 * Один клиентский компонент на весь сайт: просмотры страниц и клики по контактам.
 *
 * Клики ловятся делегированием — один слушатель на документ вместо обработчика
 * на каждой ссылке. Секции остаются серверными, в бандл не уезжает ничего лишнего,
 * а ссылки, которые заказчик когда-нибудь вставит из админки, отследятся сами.
 *
 * Адреса услуг и городов приходят пропсом: они ведутся в админке, а компонент
 * клиентский, и тянуть в браузер конфиг Payload ради типа страницы незачем.
 */
export function AnalyticsClient({
  serviceSlugs,
  citySlugs,
}: {
  serviceSlugs: string[];
  citySlugs: string[];
}) {
  const pathname = usePathname();
  const lastPath = useRef<string | null>(null);
  // считаем при отрисовке: в зависимостях эффекта тогда две строки, а не массив,
  // который у каждого рендера новый
  const { locale, type } = describe(pathname, serviceSlugs, citySlugs);

  // Переходы в App Router клиентские: обычного page_view у GTM не будет, шлём свой
  useEffect(() => {
    // Заголовок вкладки Next меняет в своём эффекте — если прочитать его сразу,
    // при клиентском переходе приедет заголовок предыдущей страницы или пустая строка.
    // Проверка адреса стоит внутри таймера: в dev StrictMode эффект перезапускается,
    // и снаружи она отменила бы единственную оставшуюся отправку.
    const timer = window.setTimeout(() => {
      if (lastPath.current === pathname) return;
      lastPath.current = pathname;

      pushEvent({
        event: "page_view",
        page_path: pathname + window.location.search,
        page_title: document.title,
        page_locale: locale,
        // по адресу 404 не опознать — он какой угодно, поэтому смотрим,
        // не отрисовалась ли страница «такой страницы нет»
        page_type: document.querySelector('[data-analytics-zone="not-found"]') ? "not_found" : type,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [pathname, locale, type]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const link = target.closest("a[href]");
      if (!(link instanceof HTMLAnchorElement)) return;
      // ссылки с этой пометкой к заявкам отношения не имеют (например, подпись разработчика)
      if (link.closest("[data-analytics-skip]")) return;

      const href = link.getAttribute("href") ?? "";
      const lead_location = zoneOf(link);

      if (href.startsWith("tel:")) {
        pushEvent({ event: "phone_click", lead_location });
      } else if (href.includes("wa.me") || href.includes("api.whatsapp.com")) {
        pushEvent({ event: "whatsapp_click", lead_location });
      } else if (href.includes("t.me/")) {
        pushEvent({ event: "telegram_click", lead_location });
      }
    };

    // capture: событие дойдёт, даже если кто-то остановит всплытие
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

function describe(
  pathname: string,
  serviceSlugs: string[],
  citySlugs: string[],
): { locale: Locale; type: PageType } {
  const [first = "", second = ""] = pathname.replace(/^\//, "").split("/");
  const locale = (routing.locales as readonly string[]).includes(first)
    ? (first as Locale)
    : routing.defaultLocale;

  if (!second) return { locale, type: "home" };
  if (second === worksSlug) return { locale, type: "works" };
  if (second === videosSlug) return { locale, type: "videos" };
  if (second === contactsSlugs[locale]) return { locale, type: "contacts" };
  if (serviceSlugs.includes(second)) return { locale, type: "service" };
  if (citySlugs.includes(second)) return { locale, type: "city" };
  return { locale, type: "other" };
}
