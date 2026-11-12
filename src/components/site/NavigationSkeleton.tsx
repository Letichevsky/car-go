"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { GallerySkeleton } from "@/components/site/GallerySkeleton";
import { ContactsSkeleton, HomeSkeleton, PageSkeleton } from "@/components/site/RouteSkeletons";
import { contactsSlugs, videosSlug, worksSlug } from "@/data/routes";
import { routing, type Locale } from "@/i18n/routing";

type Kind = "home" | "photos" | "videos" | "contacts" | "page";

/** Если страница пришла быстрее — скелетон не показываем вовсе, иначе он мелькнёт */
const SHOW_AFTER_MS = 120;
/** Подстраховка: переход оборвался — не держим скелетон вечно */
const GIVE_UP_MS = 15000;

function kindOf(pathname: string): Kind | null {
  const [first = "", second = "", ...rest] = pathname.replace(/^\/|\/$/g, "").split("/");
  if (!(routing.locales as readonly string[]).includes(first) || rest.length > 0) return null;
  if (!second) return "home";
  if (second === worksSlug) return "photos";
  if (second === videosSlug) return "videos";
  if (second === contactsSlugs[first as Locale]) return "contacts";
  return "page";
}

/**
 * Мгновенный отклик на переход между страницами сайта.
 *
 * Скелетон из `loading.tsx` приходит только вместе с ответом сервера, и пока
 * его ждут — секунда, две на медленной сети — после нажатия не происходит
 * ничего. Здесь скелетон рисуется сразу по клику, в браузере, без всякой сети:
 * знаем, куда ведёт ссылка, — знаем, какой каркас показать. Шапка остаётся на
 * месте (она выше слоя), а слой снимается, как только сменился адрес и новая
 * страница отрисовалась.
 *
 * Слушаем клики на документе целиком, а не оборачиваем каждую ссылку: так
 * отклик получают и ссылки в серверных секциях, и вставленные из админки.
 */
export function NavigationSkeleton() {
  const pathname = usePathname();
  const [pending, setPending] = useState<{ kind: Kind; from: string } | null>(null);
  const [visible, setVisible] = useState(false);
  const [offset, setOffset] = useState(0);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin) return;
      // ссылка на якорь той же страницы — это прокрутка, а не переход
      if (url.pathname === location.pathname) return;

      const kind = kindOf(url.pathname);
      if (!kind) return;

      // новая страница откроется с начала, где под шапкой её высота, — отступаем столько же,
      // даже если шапка сейчас уехала вверх. Меряем обёртку — у неё ещё линия снизу
      setOffset(document.querySelector("header")?.parentElement?.offsetHeight ?? 0);
      setVisible(false);
      setPending({ kind, from: location.pathname });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  // переход состоялся — забываем его, иначе возврат назад снова показал бы слой
  useEffect(() => {
    if (!pending || pathname === pending.from) return;
    const done = window.setTimeout(() => {
      setPending(null);
      setVisible(false);
    }, 0);
    return () => window.clearTimeout(done);
  }, [pathname, pending]);

  useEffect(() => {
    if (!pending) return;
    const show = window.setTimeout(() => setVisible(true), SHOW_AFTER_MS);
    const giveUp = window.setTimeout(() => {
      setPending(null);
      setVisible(false);
    }, GIVE_UP_MS);
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(giveUp);
    };
  }, [pending]);

  // адрес сменился — новая страница на месте, слой больше не нужен
  if (!pending || !visible || pathname !== pending.from) return null;

  return (
    <div
      aria-hidden
      className="bg-bg fixed inset-0 z-30 overflow-hidden"
      style={{ paddingTop: offset }}
    >
      {pending.kind === "home" && <HomeSkeleton />}
      {pending.kind === "photos" && <GallerySkeleton kind="photos" />}
      {pending.kind === "videos" && <GallerySkeleton kind="videos" />}
      {pending.kind === "contacts" && <ContactsSkeleton />}
      {pending.kind === "page" && <PageSkeleton />}
    </div>
  );
}
