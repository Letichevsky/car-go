"use client";

import { useCallback, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import type { GalleryPhoto } from "@/lib/content";

type LightboxProps = {
  photos: GalleryPhoto[];
  /** Индекс кадра в общем наборе */
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
};

/**
 * Просмотр кадра поверх страницы.
 *
 * Рисуется порталом в body: у ленты есть маска по краям, а маска обрезает
 * потомков — даже с position: fixed окно оказалось бы подрезанным.
 */
export function PhotoLightbox({ photos, index, onClose, onChange }: LightboxProps) {
  const t = useTranslations("gallery");
  const dialog = useRef<HTMLDivElement>(null);

  const photo = photos[index];

  const go = useCallback(
    (step: number) => onChange((index + step + photos.length) % photos.length),
    [index, onChange, photos.length],
  );

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowLeft") go(-1);
      if (event.key === "ArrowRight") go(1);
    };

    document.addEventListener("keydown", onKey);
    // страница под окном не должна прокручиваться
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialog.current?.focus();

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [go, onClose]);

  if (!photo) return null;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={t("all")}
      tabIndex={-1}
      // клик мимо снимка закрывает: слушаем сам фон, а не всплытие с кнопок
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm lg:p-10"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("close")}
        className="rounded-control absolute top-4 right-4 flex size-11 cursor-pointer items-center justify-center border border-white/25 text-white transition-colors duration-200 hover:bg-white/10 lg:top-6 lg:right-6"
      >
        <CloseIcon className="size-5" />
      </button>

      <button
        type="button"
        onClick={() => go(-1)}
        aria-label={t("prev")}
        className="rounded-control absolute left-2 flex size-12 cursor-pointer items-center justify-center border border-white/25 text-white transition-colors duration-200 hover:bg-white/10 lg:left-6"
      >
        <ChevronRightIcon className="size-6 rotate-180" />
      </button>

      <figure className="flex max-h-full flex-col items-center gap-3">
        <picture>
          {photo.avif ? (
            <source type="image/avif" srcSet={photo.avif} sizes="(max-width: 1024px) 92vw, 80vw" />
          ) : null}
          <img
            src={photo.src}
            srcSet={photo.webp}
            sizes="(max-width: 1024px) 92vw, 80vw"
            alt={photo.alt || t(`alt.${photo.category}`)}
            className="max-h-[78vh] w-auto max-w-full object-contain"
          />
        </picture>
        {/*
          Подпись — этап переезда на кадре. В едущей ленте подписей нет, только здесь.
          Кадрам, которым этап не подходит (команда на объекте), его в админке не ставят.
        */}
        <figcaption className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur">
          {photo.stage ? (
            <>
              <span className="text-sm font-semibold text-white lg:text-base">
                {t(`captions.${photo.stage}`)}
              </span>
              <span aria-hidden className="h-4 w-px bg-white/25" />
            </>
          ) : null}
          <span className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-white tabular-nums lg:text-xl">
              {index + 1}
            </span>
            <span className="text-sm font-semibold text-white/55 tabular-nums lg:text-base">
              / {photos.length}
            </span>
          </span>
        </figcaption>
      </figure>

      <button
        type="button"
        onClick={() => go(1)}
        aria-label={t("next")}
        className="rounded-control absolute right-2 flex size-12 cursor-pointer items-center justify-center border border-white/25 text-white transition-colors duration-200 hover:bg-white/10 lg:right-6"
      >
        <ChevronRightIcon className="size-6" />
      </button>
    </div>,
    document.body,
  );
}
