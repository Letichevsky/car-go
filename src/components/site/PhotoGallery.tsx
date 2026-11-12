"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { PhotoLightbox } from "@/components/site/PhotoLightbox";
import { Photo } from "@/components/ui/Photo";
import type { GalleryPhoto } from "@/lib/content";

type Gallery = { open: (id: string, from: Element | null) => void };

const PhotoGalleryContext = createContext<Gallery | null>(null);

/**
 * Просмотр фото на весь экран — как у роликов (`VideoGallery`). Оборачивает
 * страницу или блок и знает все его кадры по порядку: стрелки листают дальше,
 * от кадра первого экрана к превью и обратно. Кадры (`ZoomPhoto`) только
 * просят открыть себя.
 */
export function PhotoGallery({
  photos,
  children,
}: {
  photos: GalleryPhoto[];
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<Element | null>(null);

  const open = useCallback(
    (id: string, from: Element | null) => {
      const found = photos.findIndex((photo) => photo.id === id);
      if (found < 0) return;
      opener.current = from;
      setIndex(found);
    },
    [photos],
  );

  const close = useCallback(() => {
    setIndex(null);
    // фокус возвращается на кадр, с которого открыли: клавиатура не теряет место
    if (opener.current instanceof HTMLElement) opener.current.focus();
  }, []);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <PhotoGalleryContext.Provider value={value}>
      {children}
      {index !== null && (
        <PhotoLightbox photos={photos} index={index} onClose={close} onChange={setIndex} />
      )}
    </PhotoGalleryContext.Provider>
  );
}

type ZoomPhotoProps = {
  photo: GalleryPhoto;
  alt: string;
  sizes: string;
  /** Классы рамки: размер, пропорция, фон. Кадр внутри заполняет её целиком */
  className?: string;
  /** Классы самого снимка — для галереи колонками, где высоту задаёт кадр */
  imageClassName?: string;
  priority?: boolean;
};

/**
 * Кадр, который по нажатию открывается на весь экран. Вне `PhotoGallery` —
 * обычная картинка: так его можно ставить куда угодно без риска сломать страницу.
 */
export function ZoomPhoto({
  photo,
  alt,
  sizes,
  className,
  imageClassName = "size-full object-cover",
  priority,
}: ZoomPhotoProps) {
  const gallery = useContext(PhotoGalleryContext);
  const frame = useRef<HTMLButtonElement>(null);

  const image = (
    <Photo
      photo={photo}
      alt={gallery ? "" : alt}
      sizes={sizes}
      className={imageClassName}
      priority={priority}
    />
  );

  if (!gallery) return <div className={className}>{image}</div>;

  return (
    <button
      ref={frame}
      type="button"
      onClick={() => gallery.open(photo.id, frame.current)}
      aria-label={alt}
      aria-haspopup="dialog"
      className={`tile-pickable relative block w-full cursor-pointer overflow-hidden ${className ?? ""}`}
    >
      {image}
    </button>
  );
}
