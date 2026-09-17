import { getTranslations } from "next-intl/server";
import { CityChips } from "@/components/site/CityChips";
import { CtaBanner } from "@/components/site/CtaBanner";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Stats } from "@/components/site/Stats";
import { Photo } from "@/components/ui/Photo";
import { Reveal } from "@/components/ui/Reveal";
import { ChevronRightIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { getAboutPage, getCities, getHome, getPhotosByCategory } from "@/lib/content";
import { siteUrl } from "@/lib/site";

/**
 * «О компании». Страница отвечает на единственный вопрос, ради которого её
 * открывают: кто эти люди и можно ли пускать их в свою квартиру.
 *
 * Поэтому здесь не абстрактная история, а проверяемое: сколько лет команда
 * работает, где живут бригады, что везут с собой, куда ездят — и лица с наших
 * же объектов. Весь текст правится в админке.
 */
export async function AboutPage({ locale }: { locale: Locale }) {
  const t = await getTranslations({ locale });
  const [page, cities, home, team] = await Promise.all([
    getAboutPage(locale),
    getCities(locale),
    getHome(locale),
    getPhotosByCategory(locale, "team", 4),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: page.title,
    description: page.meta.description,
    url: `${siteUrl}/${locale}`,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader />

      <main data-analytics-zone="about-page">
        <section className="mx-auto w-full max-w-7xl px-5 pt-6 pb-12 lg:px-14 lg:pt-10 lg:pb-16">
          <nav
            aria-label="breadcrumb"
            className="text-text-muted mb-6 flex items-center gap-2 text-[0.8125rem]"
          >
            <Link href="/" className="hover:text-info transition duration-200">
              {t("nav.home")}
            </Link>
            <ChevronRightIcon className="size-3.5" />
            <span className="text-text-secondary">{page.title}</span>
          </nav>

          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
            <div className="flex flex-col gap-6">
              <Reveal immediate from="left">
                <h1 className="text-[2.25rem] leading-[1.1] font-bold tracking-[-0.035em] text-balance lg:text-[3.25rem]">
                  {page.title}
                </h1>
              </Reveal>
              <Reveal immediate from="left" delay={90}>
                <p className="text-text-secondary max-w-[36rem] text-lg leading-relaxed">
                  {page.lead}
                </p>
              </Reveal>

              {page.paragraphs.length > 0 && (
                <Reveal immediate from="up" delay={180}>
                  <div className="flex max-w-[38rem] flex-col gap-4">
                    {page.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="text-[1.0625rem] leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </Reveal>
              )}
            </div>

            <Reveal immediate from="right" delay={140}>
              <div className="bg-surface-strong aspect-[4/3] overflow-hidden lg:aspect-[5/4]">
                {team[0] && (
                  <Photo
                    photo={team[0]}
                    alt={team[0].alt || t(`gallery.alt.${team[0].category}`)}
                    sizes="(max-width: 1024px) 100vw, 34rem"
                    className="size-full object-cover"
                    priority
                  />
                )}
              </div>
            </Reveal>
          </div>
        </section>

        {/* Цифры — та же полоса, что на главной: они про компанию, тут им самое место */}
        <Stats />

        {/* Факты о команде */}
        {page.facts.length > 0 && (
          <section className="mx-auto w-full max-w-7xl px-5 pt-14 pb-14 lg:px-14 lg:pt-16 lg:pb-16">
            <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
              {page.facts.map((fact, index) => (
                <Reveal key={fact.title} from="up" delay={index * 80}>
                  <div
                    className={`flex flex-col gap-3 border-t-2 pt-5 ${index === 0 ? "border-action" : "border-border"}`}
                  >
                    <h2 className="text-xl font-bold">{fact.title}</h2>
                    <p className="text-text-secondary leading-relaxed">{fact.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* Лица с наших же объектов */}
        {team.length > 1 && (
          <section className="bg-surface border-border border-y">
            <div className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-14 lg:py-16">
              <Reveal from="up">
                <div className="mb-6 flex max-w-[40rem] flex-col gap-2">
                  <h2 className="text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
                    {page.teamTitle}
                  </h2>
                  <p className="text-text-secondary leading-relaxed">{page.teamText}</p>
                </div>
              </Reveal>
              <Reveal from="up" delay={90}>
                <div className="grid grid-cols-2 gap-1 lg:grid-cols-3 lg:gap-1.5">
                  {team.slice(1).map((photo) => (
                    <figure
                      key={photo.id}
                      className="bg-surface-strong aspect-[4/3] overflow-hidden"
                    >
                      <Photo
                        photo={photo}
                        alt={photo.alt || t(`gallery.alt.${photo.category}`)}
                        sizes="(max-width: 640px) 50vw, 30vw"
                        className="size-full object-cover"
                      />
                    </figure>
                  ))}
                </div>
              </Reveal>
            </div>
          </section>
        )}

        {/* География: города — ссылки на свои страницы */}
        <section className="mx-auto w-full max-w-7xl px-5 pt-14 pb-14 lg:px-14 lg:pt-16 lg:pb-16">
          <Reveal from="up">
            <h2 className="mb-6 text-[1.5rem] font-bold tracking-[-0.03em] lg:text-3xl">
              {home.areas.title}
            </h2>
          </Reveal>
          <Reveal from="up" delay={90}>
            <CityChips cities={cities} all={home.areas.all} />
          </Reveal>
        </section>

        <CtaBanner />
      </main>

      <SiteFooter />
      <MobileActionBar />
    </>
  );
}
