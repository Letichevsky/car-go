import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CityChips } from "@/components/site/CityChips";
import { CtaBanner } from "@/components/site/CtaBanner";
import { LeadForm } from "@/components/site/LeadForm";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRightIcon, ChevronRightIcon, PinIcon } from "@/components/ui/icons";
import { serviceIcon } from "@/components/ui/serviceIcons";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  getCities,
  getCity,
  getGalleryPhotos,
  getPhotosByCategory,
  getServices,
  getSettings,
  getVideos,
} from "@/lib/content";
import { PhotoGallery, ZoomPhoto } from "@/components/site/PhotoGallery";
import { PhotoPreview } from "@/components/site/PhotoPreview";
import { VideoPreview } from "@/components/site/VideoPreview";
import { siteUrl } from "@/lib/site";

/**
 * Страница города под локальный поиск: «mudanças Leiria» — половина запросов
 * такого бизнеса, и на них должна отвечать страница про этот город, а не общая главная.
 *
 * Чтобы это не превратилось в десяток одинаковых страниц-двойников, у каждого города
 * свой текст: чем он живёт, что учитываем на месте, какие районы и окрестности
 * обслуживаем. Всё это ведётся в админке, в карточке города.
 */
export async function CityPage({ locale, slug }: { locale: Locale; slug: string }) {
  const t = await getTranslations({ locale });
  const [city, services, cities, settings] = await Promise.all([
    getCity(locale, slug),
    getServices(locale),
    getCities(locale),
    getSettings(locale),
  ]);

  if (!city) notFound();
  const { labels } = settings;

  const [hero, photos, videos] = await Promise.all([
    getPhotosByCategory(locale, "process", 1),
    getGalleryPhotos(locale),
    getVideos(locale, "gallery", 4),
  ]);
  // семь кадров в превью и восьмой — фоном плитки «Смотреть все»; кадр первого экрана не повторяем
  const gallery = photos.filter((photo) => photo.id !== hero[0]?.id).slice(0, 8);
  // порядок просмотра на весь экран — как на странице: кадр первого экрана, потом превью
  const viewable = [...hero.slice(0, 1), ...gallery.slice(0, 7)];

  // другие города со своими страницами: перелинковка между гео-страницами
  const others = cities.filter((other) => other.slug && other.name !== city.name);

  // Разметка услуги с зоной обслуживания: по ней поиск понимает, что услуга
  // оказывается именно в этом городе
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: city.pageTitle,
    description: city.metaDescription,
    serviceType: city.pageTitle,
    url: `${siteUrl}/${locale}/${city.slug}`,
    areaServed: {
      "@type": "City",
      name: city.name,
      address: { "@type": "PostalAddress", addressLocality: city.name, addressCountry: "PT" },
    },
    provider: {
      "@type": "MovingCompany",
      name: settings.company.name,
      telephone: settings.contacts.phone,
      url: `${siteUrl}/${locale}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <PhotoGallery photos={viewable}>
        <main data-analytics-zone="city-page">
          {/* Первый экран: город, обещание и форма заявки */}
          <section className="mx-auto w-full max-w-7xl px-5 pt-6 pb-12 lg:px-14 lg:pt-10 lg:pb-16">
            <nav
              aria-label="breadcrumb"
              className="text-text-muted mb-6 flex items-center gap-2 text-[0.8125rem]"
            >
              <Link href="/" className="hover:text-info transition duration-200">
                {t("nav.home")}
              </Link>
              <ChevronRightIcon className="size-3.5" />
              <span className="text-text-secondary">{city.name}</span>
            </nav>

            <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
              <div className="flex flex-col gap-6">
                <Reveal immediate from="left">
                  <h1 className="text-[2.25rem] leading-[1.1] font-bold tracking-[-0.035em] text-balance lg:text-[3.25rem]">
                    {city.pageTitle}
                  </h1>
                </Reveal>
                {city.lead && (
                  <Reveal immediate from="left" delay={90}>
                    <p className="text-text-secondary max-w-[36rem] text-lg leading-relaxed">
                      {city.lead}
                    </p>
                  </Reveal>
                )}
                <Reveal immediate from="up" delay={180}>
                  <div className="max-w-[34rem]">
                    <LeadForm buttonLabel={t("actions.getQuote")} />
                  </div>
                </Reveal>
              </div>

              <Reveal immediate from="right" delay={140}>
                {hero[0] ? (
                  <ZoomPhoto
                    photo={hero[0]}
                    alt={hero[0].alt || t(`gallery.alt.${hero[0].category}`)}
                    sizes="(max-width: 1024px) 100vw, 34rem"
                    className="bg-surface-strong aspect-[4/3] lg:aspect-[5/4]"
                    priority
                  />
                ) : (
                  <div className="bg-surface-strong aspect-[4/3] lg:aspect-[5/4]" />
                )}
              </Reveal>
            </div>
          </section>

          {/* Текст про работу в городе */}
          {city.paragraphs.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <div className="flex max-w-[48rem] flex-col gap-4">
                  {city.paragraphs.map((paragraph) => (
                    <p key={paragraph} className="text-[1.0625rem] leading-relaxed">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </Reveal>
            </section>
          )}

          {/* Что учитываем на месте: местные особенности, а не общие слова */}
          {city.features.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-7 text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                  {t("cityPages.featuresTitle")}
                </h2>
              </Reveal>
              <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
                {city.features.map((feature, index) => (
                  <Reveal key={feature.title} from="up" delay={index * 90}>
                    <div
                      className={`flex flex-col gap-3 border-t-2 pt-5 ${index === 0 ? "border-action" : "border-border"}`}
                    >
                      <h3 className="text-xl font-bold">{feature.title}</h3>
                      <p className="text-text-secondary leading-relaxed">{feature.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Районы и окрестности: человек ищет свой квартал, а не город целиком */}
          {city.districts.length > 0 && (
            <section className="bg-surface border-border border-y">
              <div className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-14 lg:py-16">
                <Reveal from="up">
                  <h2 className="mb-6 text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
                    {t("cityPages.districtsTitle")}
                  </h2>
                </Reveal>
                <Reveal from="up" delay={90}>
                  <ul className="flex flex-wrap gap-2">
                    {city.districts.map((district) => (
                      <li
                        key={district}
                        className="rounded-control border-border-strong bg-bg inline-flex items-center gap-2 border px-3.5 py-2 text-[0.9375rem] font-semibold"
                      >
                        <PinIcon className="text-info size-4 shrink-0" />
                        {district}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            </section>
          )}

          {/* Услуги: с гео-страницы человек должен попасть на то, что ему нужно */}
          {services.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pt-14 pb-14 lg:px-14 lg:pt-16 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-6 text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
                  {t("services.title")}
                </h2>
              </Reveal>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {services.map((service, index) => {
                  const Icon = serviceIcon(service.icon);
                  return (
                    <Reveal key={service.id} from="up" delay={index * 60}>
                      <Link
                        href={`/${service.slug}`}
                        className="group border-border hover:border-info hover:shadow-card rounded-card flex h-full cursor-pointer flex-col justify-between gap-6 border p-5 transition duration-300 ease-out hover:-translate-y-1.5"
                      >
                        <Icon className="text-info size-7" />
                        <span className="flex items-center justify-between gap-3">
                          <span className="text-[1.0625rem] leading-snug font-bold">
                            {service.title}
                          </span>
                          <ArrowRightIcon className="text-info size-5 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                        </span>
                      </Link>
                    </Reveal>
                  );
                })}
              </div>
            </section>
          )}

          {/* Кадры с работ: открываются в просмотре, последняя плитка — вся галерея */}
          {gallery.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-7 text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                  {labels.photosTitle}
                </h2>
                <PhotoPreview photos={gallery.slice(0, 7)} cover={gallery[7]} labels={labels} />
              </Reveal>
            </section>
          )}

          {/* Ролики с объектов и плитка — все видео */}
          {videos.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-7 text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                  {labels.videosTitle}
                </h2>
                <VideoPreview locale={locale} videos={videos.slice(0, 3)} cover={videos[3]} />
              </Reveal>
            </section>
          )}

          {/* Другие города */}
          {others.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-6 text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
                  {t("cityPages.otherTitle")}
                </h2>
              </Reveal>
              <CityChips cities={others} />
            </section>
          )}

          <CtaBanner />
        </main>
      </PhotoGallery>

      <SiteFooter />
      <MobileActionBar />
    </>
  );
}
