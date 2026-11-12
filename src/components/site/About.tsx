import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { ArrowRightIcon, PlayIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/i18n/routing";
import { getHome, getPhotosByCategory, getVideos } from "@/lib/content";

/**
 * Секция о команде: короткий рассказ и выходы к контенту — фотографии работ и
 * видео. Обложка карточки видео — у ролика, отмеченного в админке «показывать
 * на главной», а если такого нет — у первого со страницы работ. Пока роликов нет совсем,
 * карточка честно говорит, что они готовятся.
 */
export async function About() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale()]);
  const [home, team, featured, gallery] = await Promise.all([
    getHome(locale as Locale),
    getPhotosByCategory(locale as Locale, "team", 1),
    getVideos(locale as Locale, "home", 1),
    getVideos(locale as Locale, "gallery", 1),
  ]);
  const video = featured[0] ?? gallery[0];
  const { facts, photosCard, videoCard } = home.about;
  const cover = photosCard.cover ?? team[0];
  const poster = videoCard.cover ?? video?.poster;

  return (
    <section id="about" className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
      <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14">
        <Reveal from="left">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <h2 className="text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                {home.about.title}
              </h2>
              <p className="text-[1.0625rem] font-semibold">{home.about.subtitle}</p>
            </div>
            <p className="text-text-secondary text-[1.0625rem] leading-relaxed">
              {home.about.text}
            </p>
            <ul className="flex flex-col gap-3.5">
              {facts.map((fact) => (
                <li key={fact.title} className="flex items-start gap-3">
                  <span aria-hidden className="bg-info mt-2 block size-1.5 shrink-0 rounded-full" />
                  <span className="flex flex-col gap-0.5 text-[0.9375rem]">
                    <span className="font-semibold">{fact.title}</span>
                    <span className="text-text-muted">{fact.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>

        <Reveal from="right" delay={120}>
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Фото и подпись живут в разных зонах: никаких затемнений поверх кадра */}
            <Link
              href="/works"
              className="group border-border hover:border-info hover:shadow-card rounded-card flex cursor-pointer flex-col overflow-hidden border transition duration-300 ease-out hover:-translate-y-1.5"
            >
              <span className="bg-surface-strong block aspect-[4/3] overflow-hidden">
                {cover && (
                  <Photo
                    photo={cover}
                    alt=""
                    sizes="(max-width: 640px) 100vw, 22rem"
                    className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                )}
              </span>
              <span className="flex items-center justify-between gap-3 p-5">
                <span className="flex flex-col gap-1">
                  <span className="text-lg font-bold">{photosCard.title}</span>
                  <span className="text-text-muted text-[0.875rem]">{photosCard.text}</span>
                </span>
                <ArrowRightIcon className="text-info size-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
              </span>
            </Link>

            {video ? (
              // Карточка целиком — переход на страницу работ, а не плеер: смотреть
              // ролики удобнее там, где они все, а здесь это витрина
              <Link
                href="/videos"
                className="group border-border hover:border-info hover:shadow-card rounded-card flex cursor-pointer flex-col overflow-hidden border transition duration-300 ease-out hover:-translate-y-1.5"
              >
                <span className="bg-surface-strong relative block aspect-[4/3] overflow-hidden">
                  {poster && (
                    <Photo
                      photo={poster}
                      alt=""
                      sizes="(max-width: 640px) 100vw, 22rem"
                      className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />
                  )}
                  <span
                    aria-hidden
                    className="bg-surface/90 text-action shadow-card absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-transform duration-300 ease-out group-hover:scale-110"
                  >
                    <PlayIcon className="ml-0.5 size-6" />
                  </span>
                </span>
                <span className="flex items-center justify-between gap-3 p-5">
                  <span className="flex flex-col gap-1">
                    <span className="text-lg font-bold">{videoCard.title}</span>
                    <span className="text-text-muted text-[0.875rem]">{videoCard.text}</span>
                  </span>
                  <ArrowRightIcon className="text-info size-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                </span>
              </Link>
            ) : (
              <div className="border-border bg-surface rounded-card flex flex-col overflow-hidden border border-dashed">
                <span className="bg-surface-strong text-text-muted flex aspect-[4/3] items-center justify-center px-4 text-center text-[0.8125rem]">
                  {t("about.videoSoon")}
                </span>
                <span className="flex flex-col gap-1 p-5">
                  <span className="text-lg font-bold">{videoCard.title}</span>
                  <span className="text-text-muted text-[0.875rem]">{t("about.videoText")}</span>
                </span>
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
