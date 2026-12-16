"use client";

import { useFormFields } from "@payloadcms/ui";

/**
 * Сам ролик на странице ролика — чтобы видеть, что правишь.
 *
 * Payload показывает у загруженного видео только имя файла и размер. Плеер
 * берёт файл по тому же адресу, что и сайт; обложку — из поля «Обложка»,
 * если она уже выбрана и сохранена.
 */
export function VideoPreview() {
  const url = useFormFields(([fields]) => fields.url?.value);
  const poster = useFormFields(([fields]) => fields.posterThumb?.value);

  if (typeof url !== "string" || !url) return null;

  return (
    <div className="cargo-video-preview">
      <video
        src={url}
        poster={typeof poster === "string" ? poster : undefined}
        controls
        preload="metadata"
        playsInline
      />
    </div>
  );
}
