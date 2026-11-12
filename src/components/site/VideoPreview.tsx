import { getTranslations } from "next-intl/server";
import { SeeAllTile } from "@/components/site/SeeAllTile";
import { VideoGallery } from "@/components/site/VideoGallery";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { videosSlug } from "@/data/routes";
import type { Locale } from "@/i18n/routing";
import { getSettings, type SiteVideo } from "@/lib/content";

/**
 * Несколько роликов на странице услуги или города и плитка «Смотреть все».
 * Ролики разной высоты — здесь все в одной пропорции, чтобы ряд с плиткой-переходом
 * выглядел ровно; целиком ролик видно в просмотре на весь экран.
 */
export async function VideoPreview({
  locale,
  videos,
  cover,
}: {
  locale: Locale;
  videos: SiteVideo[];
  cover?: SiteVideo;
}) {
  const [t, { labels }] = await Promise.all([getTranslations({ locale }), getSettings(locale)]);

  return (
    <VideoGallery videos={videos}>
      <div className="grid grid-cols-2 gap-1 lg:grid-cols-4 lg:gap-1.5">
        {videos.map((video) => (
          <div key={video.id} className="aspect-[3/4]">
            <VideoPlayer
              video={video}
              label={t("video.play")}
              sizes="(max-width: 1024px) 50vw, 25vw"
              fill
            />
          </div>
        ))}
        <div className="aspect-[3/4]">
          <SeeAllTile
            href={`/${videosSlug}`}
            title={labels.seeAll}
            text={labels.allVideos}
            cover={cover?.poster}
          />
        </div>
      </div>
    </VideoGallery>
  );
}
