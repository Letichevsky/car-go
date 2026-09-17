"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { PhotoLightbox } from "@/components/site/PhotoLightbox";
import { Tile } from "@/components/site/PhotoTile";
import type { GalleryPhoto } from "@/lib/content";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * Та же мозаика, что и в статичном варианте, только выложенная в горизонтальную полосу
 * и бесконечно едущая влево. Полоса дублируется, и трек сдвигается ровно на половину —
 * шов не виден, а движение целиком на CSS, то есть на видеокарте.
 */
const layout = [
  { c: 2, r: 2, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 2, prefer: "portrait" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 1, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 2, prefer: "landscape" },
  { c: 1, r: 2, prefer: "portrait" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 1, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 2, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 2, prefer: "portrait" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 1, prefer: "landscape" },
  { c: 2, r: 2, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 2, prefer: "portrait" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 1, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 2, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 2, r: 2, prefer: "landscape" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
  { c: 1, r: 1, prefer: "any" },
] as const;

const spanClass: Record<string, string> = {
  "1x1": "col-span-1 row-span-1",
  "1x2": "col-span-1 row-span-2",
  "2x1": "col-span-2 row-span-1",
  "2x2": "col-span-2 row-span-2",
};

/** Кадр в плитке меняется сам раз в этот интервал */
const ROTATE_MS = 3600;
const WAVE_SIZE = 3;
const WAVE_STEP_MS = 260;

/** Сколько секунд полоса проезжает свою длину */
const TRAVEL_SECONDS = 120;

const TILE_SIZES = "(max-width: 640px) 30vw, (max-width: 1024px) 20vw, 14vw";

/**
 * Начальная раскладка: по кругу перебираем категории, чтобы в кадре рядом не
 * оказались два одинаковых сюжета, и следим за ориентацией — в узкую плитку
 * идёт вертикальный снимок. В слотах лежат номера кадров в общем наборе.
 */
function pickInitial(photos: GalleryPhoto[]): number[] {
  const order = ["team", "process", "packing", "assembly", "result"];
  const used = new Set<number>();

  return layout.map((tile, index) => {
    const category = order[index % order.length];
    const free = (at: number) => !used.has(at);
    const fits = (photo: GalleryPhoto, at: number) =>
      free(at) && (tile.prefer === "any" || photo.orientation === tile.prefer);

    // сначала кадр нужной категории и ориентации, потом просто подходящий по форме,
    // потом любой незанятый — чтобы плитка не осталась пустой
    let at = photos.findIndex(
      (photo, position) => photo.category === category && fits(photo, position),
    );
    if (at < 0) at = photos.findIndex(fits);
    if (at < 0) at = photos.findIndex((_, position) => free(position));
    if (at < 0) at = 0;

    used.add(at);
    return at;
  });
}

export function GalleryFlow({ photos }: { photos: GalleryPhoto[] }) {
  const t = useTranslations();
  const initial = useMemo(() => pickInitial(photos), [photos]);
  const [slots, setSlots] = useState<number[]>(initial);
  const reduced = useReducedMotion();
  const [opened, setOpened] = useState<number | null>(null);

  const rotateAt = useCallback(
    (index: number) => {
      setSlots((current) => {
        const tile = layout[index];
        const shown = new Set(current);
        const fits = (photo: GalleryPhoto, at: number) =>
          !shown.has(at) && (tile.prefer === "any" || photo.orientation === tile.prefer);

        const candidates = photos
          .map((photo, at) => ({ photo, at }))
          .filter(({ photo, at }) => fits(photo, at));
        const pool =
          candidates.length > 0
            ? candidates
            : photos.map((photo, at) => ({ photo, at })).filter(({ at }) => !shown.has(at));
        if (pool.length === 0) return current;

        const next = [...current];
        next[index] = pool[Math.floor(Math.random() * pool.length)].at;
        return next;
      });
    },
    [photos],
  );

  useEffect(() => {
    if (reduced) return;

    let pending: number[] = [];

    const timer = window.setInterval(() => {
      if (document.hidden) return;
      pending = [];

      const picked = new Set<number>();
      while (picked.size < WAVE_SIZE) picked.add(Math.floor(Math.random() * layout.length));

      [...picked].forEach((index, order) => {
        pending.push(window.setTimeout(() => rotateAt(index), order * WAVE_STEP_MS));
      });
    }, ROTATE_MS);

    return () => {
      window.clearInterval(timer);
      pending.forEach(window.clearTimeout);
    };
  }, [reduced, rotateAt]);

  /** Одна копия полосы: сетка растёт вправо, ряды фиксированы */
  const strip = (copy: number) => (
    <div
      className="grid auto-cols-[3.25rem] grid-flow-col-dense [grid-template-rows:repeat(4,3.25rem)] gap-1.5 sm:auto-cols-[4rem] sm:[grid-template-rows:repeat(4,4rem)] lg:auto-cols-[4.5rem] lg:[grid-template-rows:repeat(4,4.5rem)] lg:gap-2"
      aria-hidden={copy === 1}
    >
      {layout.map((tile, index) => {
        const photo = photos[slots[index]];
        if (!photo) return null;

        return (
          <Tile
            key={`${copy}-${index}`}
            photo={photo}
            span={spanClass[`${tile.c}x${tile.r}`]}
            sizes={TILE_SIZES}
            alt={copy === 0 ? photo.alt || t(`gallery.alt.${photo.category}`) : ""}
            delay={index * 24}
            onSelect={() => setOpened(slots[index])}
          />
        );
      })}
    </div>
  );

  return (
    <>
      {opened !== null && (
        <PhotoLightbox
          photos={photos}
          index={opened}
          onClose={() => setOpened(null)}
          onChange={setOpened}
        />
      )}

      <div className="marquee overflow-hidden">
        <div
          className="marquee-track flex w-max gap-1.5 lg:gap-2"
          style={{ "--marquee-duration": `${TRAVEL_SECONDS}s` } as CSSProperties}
        >
          {strip(0)}
          {strip(1)}
        </div>
      </div>
    </>
  );
}
