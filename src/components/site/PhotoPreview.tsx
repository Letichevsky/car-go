"use client";

import { useTranslations } from "next-intl";
import { ZoomPhoto } from "@/components/site/PhotoGallery";
import { SeeAllTile } from "@/components/site/SeeAllTile";
import { worksSlug } from "@/data/routes";
import type { GalleryPhoto, SiteLabels } from "@/lib/content";

/**
 * Несколько кадров на странице услуги или города; последняя плитка ведёт во всю
 * галерею. Под неё берём ещё один кадр — затемнённым фоном, чтобы ряд не обрывался
 * пустой ячейкой. Просмотр на весь экран — от `PhotoGallery` страницы.
 */
export function PhotoPreview({
  photos,
  cover,
  labels,
}: {
  photos: GalleryPhoto[];
  cover?: GalleryPhoto;
  /** Подписи плитки — из настроек сайта в админке */
  labels: SiteLabels;
}) {
  const t = useTranslations();

  return (
    <div className="grid grid-cols-2 gap-1 lg:grid-cols-4 lg:gap-1.5">
      {photos.map((photo) => (
        <ZoomPhoto
          key={photo.id}
          photo={photo}
          alt={photo.alt || t(`gallery.alt.${photo.category}`)}
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="bg-surface-strong aspect-[4/3]"
        />
      ))}
      <div className="aspect-[4/3]">
        <SeeAllTile
          href={`/${worksSlug}`}
          title={labels.seeAll}
          text={labels.allPhotos}
          cover={cover}
        />
      </div>
    </div>
  );
}
