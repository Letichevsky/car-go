"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { GalleryPhoto } from "@/lib/content";

/**
 * Смена кадра без вздрагивания: новый снимок сначала грузится в память,
 * и только потом проявляется поверх старого. Старый убираем, когда переход закончился,
 * поэтому ни пустого места, ни мыла из заглушки в кадре не появляется.
 */
export function Tile({
  photo,
  span,
  sizes,
  alt,
  delay,
  onHover,
  onSelect,
}: {
  photo: GalleryPhoto;
  span: string;
  sizes: string;
  alt: string;
  delay: number;
  onHover?: () => void;
  /** Если передан — плитку можно открыть в просмотре, и она подсвечивается рамкой */
  onSelect?: () => void;
}) {
  const frame = useRef<HTMLElement>(null);
  const [base, setBase] = useState(photo);
  const [incoming, setIncoming] = useState<GalleryPhoto | null>(null);
  const [axis, setAxis] = useState<"x" | "y">("x");

  useEffect(() => {
    if (photo.id === base.id) return;

    let cancelled = false;

    const reveal = () => {
      if (cancelled) return;
      // длинная сторона именно у того прямоугольника, который видит человек
      const box = frame.current?.getBoundingClientRect();
      setAxis(box && box.height > box.width ? "y" : "x");
      setIncoming(photo);
    };

    const loader = new Image();
    loader.sizes = sizes;
    loader.onload = reveal;
    loader.onerror = () => {
      // формат не поддержан — пробуем webp; не выйдет и он, просто меняем кадр
      const fallback = new Image();
      fallback.sizes = sizes;
      fallback.onload = reveal;
      fallback.onerror = reveal;
      fallback.srcset = photo.webp;
    };
    loader.srcset = photo.avif || photo.webp;

    return () => {
      cancelled = true;
    };
  }, [photo, base.id, sizes]);

  const settle = useCallback(() => {
    setIncoming((current) => {
      if (current) setBase(current);
      return null;
    });
  }, []);

  // Подстраховка: если вкладка была в фоне и анимация не отыграла, слой всё равно схлопнется
  useEffect(() => {
    if (!incoming) return;
    const timer = window.setTimeout(settle, 1400);
    return () => window.clearTimeout(timer);
  }, [incoming, settle]);

  const backface = axis === "x" ? "rotateX(180deg)" : "rotateY(180deg)";

  return (
    <figure
      ref={frame}
      className={`bg-surface-strong relative overflow-hidden ${span} ${onSelect ? "tile-pickable cursor-pointer" : ""}`}
      style={{
        animation: `tile-in 600ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms both`,
        perspective: "40rem",
      }}
      onMouseEnter={onHover}
      onClick={onSelect}
      onKeyDown={
        onSelect
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect();
              }
            }
          : undefined
      }
      role={onSelect ? "button" : undefined}
      tabIndex={onSelect ? 0 : undefined}
      aria-label={onSelect ? alt : undefined}
    >
      <div
        className="relative size-full"
        style={{
          transformStyle: "preserve-3d",
          animation: incoming
            ? `tile-flip-${axis} 720ms cubic-bezier(0.45, 0.05, 0.3, 1) both`
            : undefined,
        }}
        onAnimationEnd={settle}
      >
        <TileFace photo={base} alt={incoming ? "" : alt} sizes={sizes} />
        {incoming && (
          <TileFace
            key={incoming.id}
            photo={incoming}
            alt={alt}
            sizes={sizes}
            transform={backface}
          />
        )}
      </div>
    </figure>
  );
}

/**
 * Грань переворота. Трансформация и скрытие изнанки висят на <picture>:
 * если оставить их на <img>, тег picture создаст собственный плоский контекст,
 * и вместо обратной стороны будет видно зеркальную переднюю.
 */
function TileFace({
  photo,
  alt,
  sizes,
  transform,
}: {
  photo: GalleryPhoto;
  alt: string;
  sizes: string;
  transform?: string;
}) {
  return (
    <picture
      className="absolute inset-0 block size-full"
      style={{
        backfaceVisibility: "hidden",
        WebkitBackfaceVisibility: "hidden",
        transform,
      }}
    >
      {photo.avif ? <source type="image/avif" srcSet={photo.avif} sizes={sizes} /> : null}
      <img
        src={photo.src}
        srcSet={photo.webp}
        sizes={sizes}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="size-full object-cover"
      />
    </picture>
  );
}
