import type { GalleryPhoto } from "@/lib/content";

type PhotoProps = {
  photo: GalleryPhoto;
  alt: string;
  /** Значение атрибута sizes — сколько места кадр занимает на каждом брейкпоинте */
  sizes: string;
  className?: string;
  /** Для кадра в первом экране: грузим сразу, без ленивой загрузки */
  priority?: boolean;
};

/**
 * Кадр отдаётся готовыми вариантами AVIF/WebP из медиатеки — без рантайм-оптимизации
 * хостинга. Пока файл летит, место занимает размытая заглушка, поэтому вёрстка не прыгает.
 */
export function Photo({ photo, alt, sizes, className, priority = false }: PhotoProps) {
  return (
    <picture>
      {photo.avif ? <source type="image/avif" srcSet={photo.avif} sizes={sizes} /> : null}
      <source type="image/webp" srcSet={photo.webp} sizes={sizes} />
      <img
        src={photo.src}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        className={className}
        style={
          photo.lqip
            ? {
                backgroundImage: `url(${photo.lqip})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : undefined
        }
      />
    </picture>
  );
}
