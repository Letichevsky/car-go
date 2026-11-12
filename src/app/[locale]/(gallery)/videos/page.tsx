import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { GalleryNext } from "@/components/site/GalleryNext";
import { VideoGallery } from "@/components/site/VideoGallery";
import { VideoPlayer } from "@/components/ui/VideoPlayer";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import { videosSlug, worksSlug } from "@/data/routes";
import { getGalleryPhotos, getSettings, getVideoSections } from "@/lib/content";
import { routing, type Locale } from "@/i18n/routing";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "videos" });
  const languages = Object.fromEntries(
    routing.locales.map((item) => [item, `/${item}/${videosSlug}`]),
  );

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: `/${locale}/${videosSlug}`, languages },
  };
}

/**
 * Ролики с объектов — отдельной страницей от фотографий, по разделам-услугам
 * (как ролик попадает в раздел — `getVideoSections`). Внизу переход к фотографиям.
 */
export default async function VideosPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale });
  const [sections, photos, { labels }] = await Promise.all([
    getVideoSections(locale as Locale),
    getGalleryPhotos(locale as Locale),
    getSettings(locale as Locale),
  ]);
  const anchor = (index: number) => `video-${index + 1}`;

  return (
    <main className="mx-auto w-full max-w-7xl px-5 pb-20 lg:px-14">
      <div className="flex flex-col gap-3 py-10 lg:py-14">
        <h1 className="text-[2rem] font-bold tracking-[-0.035em] lg:text-5xl">
          {t("videos.title")}
        </h1>
        <p className="text-text-secondary max-w-[42rem] text-lg leading-relaxed">
          {t("videos.subtitle")}
        </p>
      </div>

      {sections.length > 0 ? (
        <VideoGallery videos={sections.flatMap((section) => section.videos)}>
          {/* Оглавление: разделов восемь-девять, до последнего прокручивать долго */}
          <nav aria-label={t("videos.sections")} className="mb-4 flex flex-wrap gap-2">
            {sections.map((section, index) => (
              <a
                key={section.service?.id ?? "other"}
                href={`#${anchor(index)}`}
                className="border-border hover:border-info hover:text-info rounded-control border px-3.5 py-1.5 text-[0.875rem] font-semibold transition-colors duration-200"
              >
                {section.service?.title ?? t("videos.other")}
                <span className="text-text-muted ml-1.5 font-normal">{section.videos.length}</span>
              </a>
            ))}
          </nav>

          {sections.map((section, index) => (
            <section
              key={section.service?.id ?? "other"}
              id={anchor(index)}
              className="scroll-mt-24 pt-10 lg:pt-14"
            >
              <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                <h2 className="text-[1.5rem] font-bold tracking-[-0.03em] lg:text-[2rem]">
                  {section.service?.title ?? t("videos.other")}
                </h2>
                {section.service && (
                  <Link
                    href={`/${section.service.slug}`}
                    className="text-info hover:text-info-hover inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold transition-colors duration-200"
                  >
                    {t("videos.aboutService")}
                    <ArrowRightIcon className="size-4" />
                  </Link>
                )}
              </div>
              {/* Колонки, а не сетка: вертикальные и горизонтальные ролики встают без дыр */}
              <div className="columns-2 gap-2 sm:columns-3 lg:columns-4 lg:gap-3 [&>*]:mb-2 lg:[&>*]:mb-3">
                {section.videos.map((video) => (
                  <figure key={video.id} className="flex break-inside-avoid flex-col gap-2">
                    <VideoPlayer
                      video={video}
                      label={t("video.play")}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 18rem"
                    />
                    {video.title && (
                      <figcaption className="text-text-muted text-[0.875rem]">
                        {video.title}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          ))}
        </VideoGallery>
      ) : (
        <div className="border-border bg-surface rounded-card flex flex-col gap-2 border border-dashed p-6">
          <span className="text-text-muted text-[0.9375rem]">{t("about.videoText")}</span>
        </div>
      )}

      <GalleryNext
        href={`/${worksSlug}`}
        title={labels.photosTitle}
        text={t("videos.toPhotos")}
        cover={photos[0]}
      />

      <Link
        href="/"
        className="text-info hover:text-info-hover mt-8 inline-flex items-center gap-2 text-[0.9375rem] font-semibold transition-colors duration-200"
      >
        {t("works.back")}
        <ArrowRightIcon className="size-[1.0625rem]" />
      </Link>
    </main>
  );
}
