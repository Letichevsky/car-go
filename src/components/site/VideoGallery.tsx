"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { ChevronRightIcon, CloseIcon } from "@/components/ui/icons";
import { pushEvent, zoneOf } from "@/lib/analytics";
import type { SiteVideo } from "@/lib/content";

type Gallery = { open: (id: string, from: Element | null) => void };

const VideoGalleryContext = createContext<Gallery>({ open: () => {} });

export function useVideoGallery(): Gallery {
  return useContext(VideoGalleryContext);
}

/**
 * Просмотр роликов на весь экран. Оборачивает страницу и знает все её ролики в
 * том порядке, в каком они стоят, — поэтому стрелки листают дальше по странице,
 * через границы разделов. Плитки (`VideoPlayer`) только просят открыть свой.
 */
export function VideoGallery({
  videos,
  children,
}: {
  videos: SiteVideo[];
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<Element | null>(null);
  const t = useTranslations();

  const open = useCallback(
    (id: string, from: Element | null) => {
      const found = videos.findIndex((video) => video.id === id);
      if (found < 0) return;
      opener.current = from;
      setIndex(found);
      const video = videos[found];
      pushEvent({
        event: "video_play",
        lead_location: zoneOf(from),
        video_title: video?.title || t("video.play"),
      });
    },
    [videos, t],
  );

  const close = useCallback(() => {
    setIndex(null);
    // фокус возвращается на плитку, с которой открыли: клавиатура не теряет место
    if (opener.current instanceof HTMLElement) opener.current.focus();
  }, []);

  const value = useMemo(() => ({ open }), [open]);

  return (
    <VideoGalleryContext.Provider value={value}>
      {children}
      {index !== null && (
        <VideoLightbox videos={videos} index={index} onClose={close} onChange={setIndex} />
      )}
    </VideoGalleryContext.Provider>
  );
}

function VideoLightbox({
  videos,
  index,
  onClose,
  onChange,
}: {
  videos: SiteVideo[];
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const t = useTranslations("gallery");
  const dialog = useRef<HTMLDivElement>(null);
  const video = videos[index];

  const go = useCallback(
    (step: number) => onChange((index + step + videos.length) % videos.length),
    [index, onChange, videos.length],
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

  if (!video) return null;

  return createPortal(
    <div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label={video.title || t("all")}
      tabIndex={-1}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm lg:p-10"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label={t("close")}
        className="rounded-control absolute top-4 right-4 z-10 flex size-11 cursor-pointer items-center justify-center border border-white/25 text-white transition-colors duration-200 hover:bg-white/10 lg:top-6 lg:right-6"
      >
        <CloseIcon className="size-5" />
      </button>

      {videos.length > 1 && (
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label={t("prev")}
          className="rounded-control absolute left-2 z-10 flex size-12 cursor-pointer items-center justify-center border border-white/25 text-white transition-colors duration-200 hover:bg-white/10 lg:left-6"
        >
          <ChevronRightIcon className="size-6 rotate-180" />
        </button>
      )}

      <figure className="flex max-h-full max-w-full flex-col items-center gap-3">
        {/*
          key — чтобы при листании плеер создавался заново и сразу играл новый
          ролик, а не держал позицию предыдущего. Звука в роликах нет (дорожку
          снимаем при подготовке), поэтому автозапуск разрешён везде, и iOS тоже.
        */}
        <video
          key={video.id}
          src={video.src}
          poster={video.poster?.src}
          controls
          autoPlay
          muted
          playsInline
          preload="auto"
          className="max-h-[78vh] w-auto max-w-full bg-black"
          style={{ aspectRatio: `${video.width} / ${video.height}` }}
        />
        <figcaption className="flex items-center gap-3 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur">
          {video.title ? (
            <>
              <span className="text-sm font-semibold text-white lg:text-base">{video.title}</span>
              <span aria-hidden className="h-4 w-px bg-white/25" />
            </>
          ) : null}
          <span className="flex items-baseline gap-1.5">
            <span className="text-lg font-bold text-white tabular-nums lg:text-xl">
              {index + 1}
            </span>
            <span className="text-sm font-semibold text-white/55 tabular-nums lg:text-base">
              / {videos.length}
            </span>
          </span>
        </figcaption>
      </figure>

      {videos.length > 1 && (
        <button
          type="button"
          onClick={() => go(1)}
          aria-label={t("next")}
          className="rounded-control absolute right-2 z-10 flex size-12 cursor-pointer items-center justify-center border border-white/25 text-white transition-colors duration-200 hover:bg-white/10 lg:right-6"
        >
          <ChevronRightIcon className="size-6" />
        </button>
      )}
    </div>,
    document.body,
  );
}
