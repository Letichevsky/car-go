"use client";

import { useConfig, useListQuery } from "@payloadcms/ui";
import Link from "next/link";
import { useSyncExternalStore } from "react";

/**
 * Плитка для фотографий и роликов: над таблицей переключатель «Плиткой / Списком».
 *
 * В таблице у фото и роликов видно только имя файла — `IMG_2233-1.mp4` заказчику
 * ничего не говорит. В плитке каждый кадр виден целиком, а под ним — то, что
 * важно для сайта: где кадр показывается и где нет.
 *
 * Плитка рисует те же документы, что и таблица (поиск, фильтры, страницы — общие),
 * а таблицу в это время прячет CSS. Выбор запоминается в браузере, для каждого
 * раздела свой; по умолчанию — плитка.
 */

type View = "grid" | "list";

type Badge = { text: string; tone: "on" | "off" | "neutral" };

type Doc = {
  id: number | string;
  filename?: string | null;
  url?: string | null;
  thumbnailURL?: string | null;
  mimeType?: string | null;
  alt?: string | null;
  title?: string | null;
  category?: string | null;
  inGallery?: boolean | null;
  showOnHome?: boolean | null;
  team?: boolean | null;
};

const storageKey = (slug: string) => `cargo-list-view:${slug}`;
const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function useView(slug: string): [View, (view: View) => void] {
  const view = useSyncExternalStore<View>(
    subscribe,
    () => (window.localStorage.getItem(storageKey(slug)) === "list" ? "list" : "grid"),
    () => "grid",
  );
  const setView = (next: View) => {
    window.localStorage.setItem(storageKey(slug), next);
    listeners.forEach((listener) => listener());
  };
  return [view, setView];
}

function isDoc(value: unknown): value is Doc {
  return typeof value === "object" && value !== null && "id" in value;
}

/** Подписи значений из списка (например, «Что на кадре»), как их видит заказчик */
function useOptionLabels(slug: string, fieldName: string): Map<string, string> {
  const { getEntityConfig } = useConfig();
  const labels = new Map<string, string>();
  const field = getEntityConfig({ collectionSlug: slug })?.fields.find(
    (item) => "name" in item && item.name === fieldName,
  );
  if (field?.type === "select") {
    for (const option of field.options) {
      if (typeof option === "string") labels.set(option, option);
      else if (typeof option.label === "string") labels.set(option.value, option.label);
    }
  }
  return labels;
}

function badgesFor(slug: string, doc: Doc, categories: Map<string, string>): Badge[] {
  const badges: Badge[] = [];
  if (slug === "videos") {
    if (doc.showOnHome) badges.push({ text: "На главной", tone: "on" });
    if (doc.team) badges.push({ text: "Команда", tone: "neutral" });
    if (doc.inGallery === false) badges.push({ text: "Скрыто со страницы работ", tone: "off" });
  } else {
    if (doc.category) {
      badges.push({ text: categories.get(doc.category) ?? doc.category, tone: "neutral" });
    }
    if (doc.inGallery === false) badges.push({ text: "Скрыто из галереи", tone: "off" });
  }
  return badges;
}

function Preview({ doc }: { doc: Doc }) {
  if (doc.thumbnailURL) {
    // админка: превью уже уменьшено Payload до 480 px, оптимизатор Next тут не нужен
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={doc.thumbnailURL} alt="" loading="lazy" decoding="async" />;
  }
  if (doc.url && doc.mimeType?.startsWith("video/")) {
    // ролик без обложки: браузер покажет первый кадр, качая только начало файла
    return <video src={`${doc.url}#t=0.1`} preload="metadata" muted playsInline />;
  }
  if (doc.url && doc.mimeType?.startsWith("image/")) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={doc.url} alt="" loading="lazy" decoding="async" />;
  }
  return <span className="cargo-grid__empty">Нет превью</span>;
}

export function ListGrid() {
  const { collectionSlug, data } = useListQuery();
  const {
    config: {
      routes: { admin },
    },
  } = useConfig();
  const [view, setView] = useView(collectionSlug);
  const categories = useOptionLabels(collectionSlug, "category");
  const docs = (data?.docs ?? []).filter(isDoc);
  const isVideo = collectionSlug === "videos";

  return (
    <div className="cargo-grid" data-view={view}>
      <div className="cargo-grid__switch" role="group" aria-label="Как показывать">
        <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>
          Плиткой
        </button>
        <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>
          Списком
        </button>
      </div>

      {view === "grid" && (
        <ul className="cargo-grid__list">
          {docs.map((doc) => {
            const caption = (isVideo ? doc.title : doc.alt)?.trim();
            return (
              <li key={doc.id}>
                <Link
                  className="cargo-grid__card"
                  href={`${admin}/collections/${collectionSlug}/${doc.id}`}
                >
                  <span className="cargo-grid__media" data-video={isVideo || undefined}>
                    <Preview doc={doc} />
                  </span>
                  {/* пустую подпись не пишем: «Без подписи» на каждой карточке — только шум */}
                  {caption && <span className="cargo-grid__caption">{caption}</span>}
                  <span className="cargo-grid__badges">
                    {badgesFor(collectionSlug, doc, categories).map((badge) => (
                      <span key={badge.text} className="cargo-grid__badge" data-tone={badge.tone}>
                        {badge.text}
                      </span>
                    ))}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
