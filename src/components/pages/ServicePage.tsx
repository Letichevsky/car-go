import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { CtaBanner } from "@/components/site/CtaBanner";
import { LeadForm } from "@/components/site/LeadForm";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Reveal } from "@/components/ui/Reveal";
import { ArrowRightIcon, CheckIcon, ChevronRightIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import {
  getGalleryPhotos,
  getService,
  getServicePhotos,
  getServices,
  getServiceSteps,
  getSettings,
  getVideos,
  topUp,
} from "@/lib/content";
import { PhotoGallery, ZoomPhoto } from "@/components/site/PhotoGallery";
import { PhotoPreview } from "@/components/site/PhotoPreview";
import { VideoPreview } from "@/components/site/VideoPreview";
import { siteUrl } from "@/lib/site";

/**
 * Страница одной услуги. Весь текст — из админки, адрес локализован,
 * поэтому путь всегда считаем от локали.
 */
export async function ServicePage({ locale, slug }: { locale: Locale; slug: string }) {
  const t = await getTranslations({ locale });
  const [service, steps, all, { labels }] = await Promise.all([
    getService(locale, slug),
    getServiceSteps(locale),
    getServices(locale),
    getSettings(locale),
  ]);

  if (!service) notFound();

  // Кадр первого экрана, семь в превью и ещё один — фоном плитки «Смотреть все».
  // Роликов три и четвёртый под плитку. Своих не хватает — добираем общими.
  const [ownPhotos, allPhotos, ownVideos, allVideos] = await Promise.all([
    getServicePhotos(locale, service.id, service.photos, 9),
    getGalleryPhotos(locale),
    getVideos(locale, { service: service.id }, 4),
    getVideos(locale, "gallery", 4),
  ]);
  // Главное фото выбирают в карточке услуги; не выбрано — первый кадр услуги.
  // В превью оно не повторяется
  const hero = service.cover ?? ownPhotos[0] ?? allPhotos[0] ?? null;
  const gallery = topUp(
    ownPhotos.filter((photo) => photo.id !== hero?.id),
    allPhotos.filter((photo) => photo.id !== hero?.id),
    8,
  );
  // порядок просмотра на весь экран — как на странице: главное фото, потом превью
  const viewable = hero ? [hero, ...gallery.slice(0, 7)] : gallery.slice(0, 7);
  const videos = topUp(ownVideos, allVideos, 4);
  const others = all.filter((other) => other.id !== service.id);

  // Разметка услуги и вопросов: расширенный сниппет в поиске тянется именно отсюда
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: service.pageTitle,
      description: service.metaDescription,
      serviceType: service.pageTitle,
      url: `${siteUrl}/${locale}/${service.slug}`,
      areaServed: [
        { "@type": "City", name: "Lisboa" },
        { "@type": "Country", name: "Portugal" },
      ],
      provider: { "@type": "MovingCompany", name: "Car-Go!" },
    },
    ...(service.faq.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: service.faq.map((entry) => ({
              "@type": "Question",
              name: entry.question,
              acceptedAnswer: { "@type": "Answer", text: entry.answer },
            })),
          },
        ]
      : []),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <PhotoGallery photos={viewable}>
        <main>
          {/* Первый экран услуги: обещание, заявка и один кадр с работы */}
          <section
            data-analytics-zone="service-hero"
            className="mx-auto w-full max-w-7xl px-5 pt-6 pb-12 lg:px-14 lg:pt-10 lg:pb-16"
          >
            <nav
              aria-label="breadcrumb"
              className="text-text-muted mb-6 flex items-center gap-2 text-[0.8125rem]"
            >
              <Link href="/" className="hover:text-info transition duration-200">
                {t("nav.home")}
              </Link>
              <ChevronRightIcon className="size-3.5" />
              <span className="text-text-secondary">{service.pageTitle}</span>
            </nav>

            <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
              <div className="flex flex-col gap-6">
                <Reveal immediate from="left">
                  <h1 className="text-[2.25rem] leading-[1.1] font-bold tracking-[-0.035em] text-balance lg:text-[3.25rem]">
                    {service.pageTitle}
                  </h1>
                </Reveal>
                <Reveal immediate from="left" delay={90}>
                  <p className="text-text-secondary max-w-[36rem] text-lg leading-relaxed">
                    {service.lead}
                  </p>
                </Reveal>
                <Reveal immediate from="up" delay={180}>
                  <div className="max-w-[34rem]">
                    <LeadForm buttonLabel={t("actions.getQuote")} />
                  </div>
                </Reveal>
              </div>

              <Reveal immediate from="right" delay={140}>
                {hero ? (
                  <ZoomPhoto
                    photo={hero}
                    alt={hero.alt || t(`gallery.alt.${hero.category}`)}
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

          {/* Что входит */}
          {service.includes.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <div className="border-border bg-surface rounded-card flex flex-col gap-6 border p-6 lg:p-10">
                  <h2 className="text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
                    {t("servicePages.common.includesTitle")}
                  </h2>
                  <ul className="grid gap-4 sm:grid-cols-2">
                    {service.includes.map((line) => (
                      <li
                        key={line}
                        className="flex items-start gap-3 text-[1.0625rem] leading-relaxed"
                      >
                        <CheckIcon className="text-info mt-1 size-5 shrink-0" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            </section>
          )}

          {/* Как проходит */}
          {steps.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-7 text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                  {t("servicePages.common.stepsTitle")}
                </h2>
              </Reveal>
              <div className="grid gap-8 lg:grid-cols-3 lg:gap-12">
                {steps.map((step, index) => (
                  <Reveal key={step.title} from="up" delay={index * 90}>
                    <div
                      className={`flex flex-col gap-3 border-t-2 pt-5 ${index === 0 ? "border-action" : "border-border"}`}
                    >
                      <span className="text-text-muted text-sm font-semibold">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <h3 className="text-xl font-bold">{step.title}</h3>
                      <p className="text-text-secondary leading-relaxed">{step.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Кадры с этой работы: открываются в просмотре, последняя плитка — вся галерея */}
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

          {/* Ролики с этой работы и плитка — все видео */}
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

          {/* Частые вопросы */}
          {service.faq.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-7 text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                  {t("servicePages.common.faqTitle")}
                </h2>
              </Reveal>
              <div className="flex flex-col">
                {service.faq.map((entry, index) => (
                  <Reveal key={entry.question} from="up" delay={index * 80}>
                    <div className="border-border grid gap-2 border-t py-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
                      <h3 className="text-lg font-bold">{entry.question}</h3>
                      <p className="text-text-secondary leading-relaxed">{entry.answer}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          {/* Перелинковка на остальные услуги */}
          {others.length > 0 && (
            <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
              <Reveal from="up">
                <h2 className="mb-6 text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
                  {t("servicePages.common.otherTitle")}
                </h2>
              </Reveal>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {others.map((other, index) => (
                  <Reveal key={other.id} from="up" delay={index * 60}>
                    <Link
                      href={`/${other.slug}`}
                      className="group border-border hover:border-info hover:shadow-card rounded-card flex h-full cursor-pointer flex-col justify-between gap-6 border p-5 transition duration-300 ease-out hover:-translate-y-1.5"
                    >
                      <span className="text-[1.0625rem] leading-snug font-bold">{other.title}</span>
                      <ArrowRightIcon className="text-info size-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
                    </Link>
                  </Reveal>
                ))}
              </div>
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
