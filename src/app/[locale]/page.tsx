import { setRequestLocale } from "next-intl/server";
import { Areas } from "@/components/site/Areas";
import { CtaBanner } from "@/components/site/CtaBanner";
import { Faq } from "@/components/site/Faq";
import { Hero } from "@/components/site/Hero";
import { HowItWorks } from "@/components/site/HowItWorks";
import { MobileActionBar } from "@/components/site/MobileActionBar";
import { PromiseBlock } from "@/components/site/Promise";
import { Reviews } from "@/components/site/Reviews";
import { WhyUs } from "@/components/site/WhyUs";
import { WorksSection } from "@/components/site/WorksSection";
import { About } from "@/components/site/About";
import { Services } from "@/components/site/Services";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { Stats } from "@/components/site/Stats";
import { getCities, getFaq, getHome, getSettings } from "@/lib/content";
import { siteUrl } from "@/lib/site";
import type { Locale } from "@/i18n/routing";

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale as Locale);

  const [faq, cities, home, settings] = await Promise.all([
    getFaq(locale as Locale),
    getCities(locale as Locale),
    getHome(locale as Locale),
    getSettings(locale as Locale),
  ]);
  const { contacts, company } = settings;

  // Разметка для поиска: локальный бизнес с зоной обслуживания и частые вопросы.
  // Города и вопросы ведутся в админке; пока вопросов нет, блок FAQPage не выводим —
  // пустая разметка поиску только мешает. Адрес и часы добавим, когда получим их.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "MovingCompany",
      name: company.name,
      description: home.meta.description,
      telephone: contacts.phone,
      // реквизиты уходят в разметку, только когда они есть в админке
      ...(company.legalName ? { legalName: company.legalName } : {}),
      ...(company.taxId ? { taxID: company.taxId } : {}),
      ...(company.address
        ? {
            address: {
              "@type": "PostalAddress",
              streetAddress: company.address,
              addressCountry: "PT",
            },
          }
        : {}),
      url: `${siteUrl}/${locale}`,
      areaServed: [
        ...cities.map((city) => ({ "@type": "City", name: city.name })),
        { "@type": "Country", name: "Portugal" },
      ],
      availableLanguage: ["pt", "en", "ru", "uk"],
    },
    ...(faq.length > 0
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.map((entry) => ({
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
      <main>
        <Hero />
        <Stats />
        <Services />
        <Areas />
        <WorksSection />
        <About />
        <HowItWorks />
        <WhyUs />
        <Reviews />
        <PromiseBlock />
        <Faq />
        <CtaBanner />
      </main>
      <SiteFooter />
      {/* На первом экране уже есть красная кнопка в форме — панель ждёт секции услуг */}
      <MobileActionBar revealFrom="services" />
    </>
  );
}
