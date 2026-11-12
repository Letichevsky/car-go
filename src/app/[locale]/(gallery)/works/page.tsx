import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { PhotoGallery, ZoomPhoto } from "@/components/site/PhotoGallery";
import { Reveal } from "@/components/ui/Reveal";
import { Link } from "@/i18n/navigation";
import { ArrowRightIcon } from "@/components/ui/icons";
import { getGalleryPhotos, getSettings, getVideos } from "@/lib/content";
import { GalleryNext } from "@/components/site/GalleryNext";
import { videosSlug } from "@/data/routes";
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
  const t = await getTranslations({ locale, namespace: "works" });
  const languages = Object.fromEntries(routing.locales.map((item) => [item, `/${item}/works`]));

  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
    alternates: { canonical: `/${locale}/works`, languages },
  };
}

export default async function WorksPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const t = await getTranslations({ locale });
  const [photos, videos, { labels }] = await Promise.all([
    getGalleryPhotos(locale as Locale),
    getVideos(locale as Locale, "gallery", 1),
    getSettings(locale as Locale),
  ]);

  return (
    <main className="mx-auto w-full max-w-7xl px-5 pb-20 lg:px-14">
      <div className="flex flex-col gap-3 py-10 lg:py-14">
        <h1 className="text-[2rem] font-bold tracking-[-0.035em] lg:text-5xl">
          {t("works.title")}
        </h1>
        <p className="text-text-secondary max-w-[42rem] text-lg leading-relaxed">
          {t("works.subtitle")}
        </p>
      </div>

      <PhotoGallery photos={photos}>
        <div className="columns-2 gap-2 sm:columns-3 lg:columns-4 [&>*]:mb-2">
          {photos.map((photo, index) => (
            <Reveal key={photo.id} from="up" delay={(index % 6) * 60}>
              <ZoomPhoto
                photo={photo}
                alt={photo.alt || t(`gallery.alt.${photo.category}`)}
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 22rem"
                className="bg-surface-strong"
                imageClassName="w-full object-cover"
                priority={index < 4}
              />
            </Reveal>
          ))}
        </div>
      </PhotoGallery>

      <GalleryNext
        href={`/${videosSlug}`}
        title={labels.videosTitle}
        text={t("works.toVideos")}
        cover={videos[0]?.poster}
        play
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
