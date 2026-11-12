"use client";

import { useRef } from "react";
import { Photo } from "@/components/ui/Photo";
import { PlayIcon } from "@/components/ui/icons";
import { useVideoGallery } from "@/components/site/VideoGallery";
import type { SiteVideo } from "@/lib/content";

type VideoPlayerProps = {
  video: SiteVideo;
  /** Подпись кнопки для читалок экрана, если у ролика нет своей подписи */
  label: string;
  sizes: string;
  className?: string;
  /** Пропорцию задаёт ячейка сетки, а не сам ролик: обложка обрезается по ней */
  fill?: boolean;
};

/**
 * Плитка ролика: обложка со знаком «смотреть». Ролик не играет в плитке, а по
 * нажатию сразу открывается на весь экран в просмотре (`VideoGallery`) — там
 * его видно целиком, и соседние листаются стрелками.
 *
 * До нажатия это обычная картинка в AVIF/WebP: тридцать роликов на странице не
 * тянут ни байта видео, и бюджет первого экрана (§8 журнала) не страдает.
 */
export function VideoPlayer({ video, label, sizes, className, fill = false }: VideoPlayerProps) {
  const gallery = useVideoGallery();
  const tile = useRef<HTMLButtonElement>(null);
  const name = video.title || label;

  return (
    <button
      ref={tile}
      type="button"
      onClick={() => gallery.open(video.id, tile.current)}
      aria-label={name}
      aria-haspopup="dialog"
      className={`group bg-surface-strong relative block w-full cursor-pointer overflow-hidden ${fill ? "h-full" : ""} ${className ?? ""}`}
      style={fill ? undefined : { aspectRatio: `${video.width} / ${video.height}` }}
    >
      {video.poster ? (
        <Photo
          photo={video.poster}
          alt=""
          sizes={sizes}
          className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        // обложки нет — первый кадр отдаёт сам браузер, ему хватает заголовка файла
        <video
          src={`${video.src}#t=0.1`}
          preload="metadata"
          muted
          playsInline
          tabIndex={-1}
          aria-hidden
          className="pointer-events-none size-full object-cover"
        />
      )}
      <span
        aria-hidden
        className="bg-surface/90 text-action shadow-card absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-transform duration-300 ease-out group-hover:scale-110 lg:size-16"
      >
        <PlayIcon className="ml-0.5 size-6 lg:size-7" />
      </span>
    </button>
  );
}
