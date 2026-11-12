import { cache } from "react";
import { getPayload, type Where } from "payload";
import config from "@payload-config";
import { routing, type Locale } from "@/i18n/routing";
import type { Media, Video } from "@/payload-types";

/**
 * Единственная дверь в контент админки для страниц сайта.
 *
 * Локальный API Payload ходит в базу напрямую, без HTTP, — страницы статические,
 * и запросы уходят в момент сборки. Компоненты сюда обращаются за готовыми
 * простыми типами и ничего не знают ни про Payload, ни про форму его документов:
 * поменяется коллекция — правится только этот файл.
 */
async function cms() {
  return getPayload({ config });
}

export type FaqItem = { question: string; answer: string };

export async function getFaq(locale: Locale): Promise<FaqItem[]> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: "faq",
    locale,
    sort: "order",
    limit: 50,
    depth: 0,
  });

  return docs.map((doc) => ({ question: doc.question, answer: doc.answer }));
}

/** Плашка города: у части городов есть своя страница, тогда плашка ведёт на неё */
export type CityChip = { name: string; slug: string | null };

export async function getCities(locale: Locale): Promise<CityChip[]> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: "cities",
    locale,
    sort: "order",
    limit: 50,
    depth: 0,
  });

  return docs.map((doc) => ({ name: doc.name, slug: doc.slug || null }));
}

/** Всё, что нужно странице города */
export type CityDetails = {
  id: string;
  name: string;
  slug: string;
  pageTitle: string;
  lead: string;
  paragraphs: string[];
  /** Районы и окрестности — названия одни на всех языках */
  districts: string[];
  features: { title: string; text: string }[];
  metaTitle: string;
  metaDescription: string;
};

export async function getCity(locale: Locale, slug: string): Promise<CityDetails | undefined> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: "cities",
    locale,
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
  });

  const doc = docs[0];
  if (!doc?.slug) return undefined;

  // у города со страницей заполнены не все поля сразу: пустые секции страница не рисует
  return {
    id: String(doc.id),
    name: doc.name,
    slug: doc.slug,
    pageTitle: doc.pageTitle || doc.name,
    lead: doc.lead ?? "",
    paragraphs: (doc.paragraphs ?? []).map((row) => row.text),
    districts: (doc.districts ?? []).map((row) => row.name),
    features: (doc.features ?? []).map((row) => ({ title: row.title, text: row.text })),
    metaTitle: doc.metaTitle || doc.pageTitle || doc.name,
    metaDescription: doc.metaDescription ?? "",
  };
}

/** Адреса страниц городов на всех языках — для маршрутов, hreflang и карты сайта */
export type CityRoute = { id: string; slugs: Record<Locale, string> };

export async function getCityRoutes(): Promise<CityRoute[]> {
  const payload = await cms();

  // те же четыре запроса вместо `locale: "all"`, что и у услуг, и по той же причине
  const perLocale = await Promise.all(
    routing.locales.map(async (locale) => {
      const { docs } = await payload.find({
        collection: "cities",
        locale,
        sort: "order",
        limit: 50,
        depth: 0,
      });
      return { locale, docs };
    }),
  );

  const base = perLocale.find((entry) => entry.locale === routing.defaultLocale)?.docs ?? [];

  // без адреса город остаётся плашкой: страницы у него нет
  return base
    .filter((doc) => Boolean(doc.slug))
    .map((doc) => ({
      id: String(doc.id),
      slugs: Object.fromEntries(
        perLocale.map(({ locale, docs }) => [
          locale,
          docs.find((item) => item.id === doc.id)?.slug || doc.slug,
        ]),
      ) as Record<Locale, string>,
    }));
}

export type StatItem = {
  value: number;
  suffix: string;
  label: string;
  countFrom: number;
  accent: boolean;
};

export async function getStats(locale: Locale): Promise<StatItem[]> {
  const payload = await cms();
  const stats = await payload.findGlobal({ slug: "stats", locale, depth: 0 });

  return (stats.items ?? []).map((item) => ({
    value: item.value,
    suffix: item.suffix ?? "",
    label: item.label,
    countFrom: item.countFrom ?? 0,
    accent: Boolean(item.accent),
  }));
}

export type ReviewItem = { id: string; author: string; city: string; text: string };

export async function getReviews(locale: Locale): Promise<ReviewItem[]> {
  const payload = await cms();
  // без `draft: true` Payload отдаёт только опубликованные документы —
  // черновик отзыва остаётся в админке и на сайт не выходит
  const { docs } = await payload.find({
    collection: "reviews",
    locale,
    sort: "order",
    limit: 12,
    depth: 0,
  });

  return docs.map((doc) => ({
    id: String(doc.id),
    author: doc.author,
    city: doc.city,
    text: doc.text,
  }));
}

/** Кадр, готовый к разметке: наборы источников уже собраны строками */
export type GalleryPhoto = {
  id: string;
  category: string;
  stage: string | null;
  alt: string;
  width: number;
  height: number;
  orientation: "portrait" | "landscape";
  lqip: string;
  avif: string;
  webp: string;
  src: string;
};

type MediaSize = { url?: string | null; width?: number | null } | null | undefined;

function srcset(items: MediaSize[]): string {
  const parts: string[] = [];
  for (const item of items) {
    if (item?.url && item.width) parts.push(`${item.url} ${item.width}w`);
  }
  return parts.join(", ");
}

function toPhoto(doc: Media): GalleryPhoto {
  const sizes = doc.sizes;
  const width = doc.width ?? 0;
  const height = doc.height ?? 0;

  return {
    id: String(doc.id),
    category: doc.category,
    stage: doc.stage ?? null,
    alt: doc.alt ?? "",
    width,
    height,
    orientation: height > width ? "portrait" : "landscape",
    lqip: doc.lqip ?? "",
    avif: srcset([sizes?.thumbAvif, sizes?.cardAvif, sizes?.fullAvif]),
    webp: srcset([sizes?.thumb, sizes?.card, sizes?.full]),
    src: sizes?.full?.url ?? sizes?.card?.url ?? sizes?.thumb?.url ?? doc.url ?? "",
  };
}

/** Кадры для ленты на главной и страницы работ */
export const getGalleryPhotos = cache(async (locale: Locale): Promise<GalleryPhoto[]> => {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: "media",
    locale,
    where: { inGallery: { equals: true }, posterOnly: { not_equals: true } },
    sort: "order",
    limit: 300,
    depth: 0,
  });

  return docs.map(toPhoto);
});

/** Кадры одной категории: их показывают страницы услуг и карточка команды */
export const getPhotosByCategory = cache(
  async (locale: Locale, category: string, limit = 4): Promise<GalleryPhoto[]> => {
    const payload = await cms();
    const { docs } = await payload.find({
      collection: "media",
      locale,
      where: { category: { equals: category }, posterOnly: { not_equals: true } },
      sort: "order",
      limit,
      depth: 0,
    });

    return docs.map(toPhoto);
  },
);

/**
 * Кадры для страницы услуги.
 *
 * Сначала те, что привязаны к ней в медиатеке: заказчик отобрал снимки именно
 * этой работы. Если не привязан ни один — страница берёт кадры по категории,
 * как было раньше, и не остаётся пустой.
 */
export const getServicePhotos = cache(
  async (
    locale: Locale,
    serviceId: string,
    fallbackCategory: string,
    limit = 4,
  ): Promise<GalleryPhoto[]> => {
    const payload = await cms();
    const id = Number(serviceId);

    const { docs } = await payload.find({
      collection: "media",
      locale,
      where: {
        services: { in: [Number.isFinite(id) ? id : serviceId] },
        posterOnly: { not_equals: true },
      },
      sort: "order",
      limit,
      depth: 0,
    });

    if (docs.length > 0) return docs.map(toPhoto);

    return getPhotosByCategory(locale, fallbackCategory, limit);
  },
);

/**
 * Ролик, готовый к разметке. Пропорции берутся у обложки: место под ролик
 * зарезервировано заранее, и страница не прыгает, когда он подгрузится. Без
 * обложки считаем ролик вертикальным — так снимают с телефона.
 */
export type SiteVideo = {
  id: string;
  src: string;
  type: string;
  title: string;
  width: number;
  height: number;
  poster: GalleryPhoto | null;
  /** Услуги, к которым привязан ролик, — по ним страница видео делит его на разделы */
  services: string[];
};

function toVideo(doc: Video): SiteVideo {
  const poster = typeof doc.poster === "object" && doc.poster ? toPhoto(doc.poster) : null;

  return {
    id: String(doc.id),
    src: doc.url ?? "",
    type: doc.mimeType === "video/quicktime" ? "video/mp4" : (doc.mimeType ?? "video/mp4"),
    title: doc.title ?? "",
    width: poster?.width || 9,
    height: poster?.height || 16,
    poster,
    services: (doc.services ?? []).map((item) => String(typeof item === "object" ? item.id : item)),
  };
}

type VideoFilter = "gallery" | "home" | "team" | { service: string };

/**
 * Ролики для страницы работ, карточки на главной, страницы услуги или блока
 * команды на странице «О компании».
 * Обложка подтягивается вместе с роликом (`depth: 1`) — второго запроса не нужно.
 */
export const getVideos = cache(
  async (locale: Locale, filter: VideoFilter, limit = 60): Promise<SiteVideo[]> => {
    const payload = await cms();

    const where: Where =
      filter === "gallery"
        ? { inGallery: { equals: true } }
        : filter === "home"
          ? { showOnHome: { equals: true } }
          : filter === "team"
            ? { team: { equals: true } }
            : {
                services: {
                  in: [
                    Number.isFinite(Number(filter.service))
                      ? Number(filter.service)
                      : filter.service,
                  ],
                },
              };

    const { docs } = await payload.find({
      collection: "videos",
      locale,
      where,
      sort: "order",
      limit,
      depth: 1,
    });

    return docs.map(toVideo).filter((video) => video.src);
  },
);

/** Раздел страницы видео: услуга с её роликами; `service: null` — ролики без услуги */
export type VideoSection = { service: ServiceCard | null; videos: SiteVideo[] };

/**
 * Ролики по разделам-услугам для страницы видео.
 *
 * Ролик привязан сразу к нескольким услугам — сборка шкафа это и «монтаж», и
 * «под ключ», и «квартирный переезд». Показать его в каждом разделе — значит
 * трижды повторить один и тот же ролик на одной странице. Поэтому ролик встаёт
 * один раз, в самый узкий из своих разделов: туда, где роликов меньше всего,
 * — там он нужнее и точнее описывает работу. При равенстве решает порядок услуг.
 * Разделы идут в порядке услуг на сайте, пустые не показываются.
 */
export const getVideoSections = cache(async (locale: Locale): Promise<VideoSection[]> => {
  const [videos, services] = await Promise.all([getVideos(locale, "gallery"), getServices(locale)]);

  const size = new Map<string, number>();
  for (const video of videos) {
    for (const id of video.services) size.set(id, (size.get(id) ?? 0) + 1);
  }
  const rank = new Map(services.map((service, index) => [service.id, index]));

  const byService = new Map<string, SiteVideo[]>();
  const loose: SiteVideo[] = [];

  for (const video of videos) {
    const home = video.services
      .filter((id) => rank.has(id))
      .sort(
        (a, b) =>
          (size.get(a) ?? 0) - (size.get(b) ?? 0) || (rank.get(a) ?? 0) - (rank.get(b) ?? 0),
      )[0];

    if (!home) {
      loose.push(video);
      continue;
    }
    byService.set(home, [...(byService.get(home) ?? []), video]);
  }

  const sections: VideoSection[] = services
    .filter((service) => byService.has(service.id))
    .map((service) => ({ service, videos: byService.get(service.id) ?? [] }));

  if (loose.length > 0) sections.push({ service: null, videos: loose });
  return sections;
});

/** Карточка-переход в блоке «Кто приедет»; без обложки кадр подбирает сайт */
export type HomeCard = { cover: GalleryPhoto | null; title: string; text: string };

/** Тексты всех секций главной — один блок в админке, одна выборка на отрисовку */
export type HomeContent = {
  meta: { title: string; description: string };
  hero: { eyebrow: string; title: string; subtitle: string };
  price: {
    title: string;
    text: string;
    includes: string[];
    rows: { label: string; value: string; accent: boolean }[];
    note: string;
  };
  services: { heading: string; tagline: string; subtitle: string };
  works: { title: string; subtitle: string };
  about: {
    title: string;
    subtitle: string;
    text: string;
    facts: { title: string; text: string }[];
    photosCard: HomeCard;
    videoCard: HomeCard;
  };
  how: { title: string; subtitle: string; steps: { title: string; text: string }[] };
  why: { title: string; subtitle: string; items: { title: string; text: string }[] };
  reviews: { title: string; subtitle: string };
  promise: { title: string; paragraphs: string[]; points: string[]; hint: string };
  cta: { title: string; paragraphs: string[]; hint: string };
  areas: {
    heading: string;
    lead: string[];
    all: string;
    note: string;
    otherCityTitle: string;
    otherCityText: string;
    title: string;
  };
};

/**
 * Секции главной берут свой кусок отсюда. `cache` из React держит результат
 * в пределах одной отрисовки: секций много, а запрос в базу нужен один.
 */
export const getHome = cache(async (locale: Locale): Promise<HomeContent> => {
  const payload = await cms();
  // depth 1 — ради обложек карточек: других связей у блока нет
  const home = await payload.findGlobal({ slug: "home", locale, depth: 1 });

  const texts = (rows?: { text: string }[] | null) => (rows ?? []).map((row) => row.text);
  const pairs = (rows?: { title: string; text: string }[] | null) =>
    (rows ?? []).map((row) => ({ title: row.title, text: row.text }));
  const card = (value: { cover?: number | Media | null; title: string; text: string }) => ({
    cover: typeof value.cover === "object" && value.cover ? toPhoto(value.cover) : null,
    title: value.title,
    text: value.text,
  });

  return {
    meta: { title: home.meta.title, description: home.meta.description },
    hero: home.hero,
    price: {
      title: home.price.title,
      text: home.price.text,
      includes: texts(home.price.includes),
      rows: (home.price.rows ?? []).map((row) => ({
        label: row.label,
        value: row.value,
        accent: Boolean(row.accent),
      })),
      note: home.price.note,
    },
    services: home.services,
    works: home.works,
    about: {
      title: home.about.title,
      subtitle: home.about.subtitle,
      text: home.about.text,
      facts: pairs(home.about.facts),
      photosCard: card(home.about.photosCard),
      videoCard: card(home.about.videoCard),
    },
    how: { ...home.how, steps: pairs(home.how.steps) },
    why: { ...home.why, items: pairs(home.why.items) },
    reviews: home.reviews,
    promise: {
      title: home.promise.title,
      paragraphs: texts(home.promise.paragraphs),
      points: texts(home.promise.points),
      hint: home.promise.hint,
    },
    cta: {
      title: home.cta.title,
      paragraphs: texts(home.cta.paragraphs),
      hint: home.cta.hint,
    },
    areas: {
      heading: home.areas.heading,
      lead: texts(home.areas.lead),
      all: home.areas.all,
      note: home.areas.note,
      otherCityTitle: home.areas.otherCityTitle,
      otherCityText: home.areas.otherCityText,
      title: home.areas.title,
    },
  };
});

/** Услуга в списках: карточки на главной, меню шапки, меню телефона, подвал */
export type ServiceCard = { id: string; slug: string; title: string; text: string; icon: string };

export async function getServices(locale: Locale): Promise<ServiceCard[]> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: "services",
    locale,
    sort: "order",
    limit: 100,
    depth: 0,
  });

  return docs.map((doc) => ({
    id: String(doc.id),
    slug: doc.slug,
    title: doc.title,
    text: doc.cardText,
    icon: doc.icon,
  }));
}

/** Всё, что нужно странице одной услуги */
export type ServiceDetails = ServiceCard & {
  /** Заголовок страницы: длиннее карточного, если задан в админке */
  pageTitle: string;
  lead: string;
  photos: string;
  /** Главное фото, выбранное в админке; `null` — первый кадр услуги */
  cover: GalleryPhoto | null;
  includes: string[];
  faq: FaqItem[];
  metaTitle: string;
  metaDescription: string;
};

export async function getService(
  locale: Locale,
  slug: string,
): Promise<ServiceDetails | undefined> {
  const payload = await cms();
  const { docs } = await payload.find({
    collection: "services",
    locale,
    where: { slug: { equals: slug } },
    limit: 1,
    // глубина 1 — ради главного фото: оно приходит готовой записью медиатеки
    depth: 1,
  });

  const doc = docs[0];
  if (!doc) return undefined;

  return {
    id: String(doc.id),
    slug: doc.slug,
    title: doc.title,
    text: doc.cardText,
    icon: doc.icon,
    pageTitle: doc.pageTitle || doc.title,
    lead: doc.lead,
    photos: doc.photos,
    cover: typeof doc.cover === "object" && doc.cover ? toPhoto(doc.cover) : null,
    includes: (doc.includes ?? []).map((row) => row.line),
    faq: (doc.faq ?? []).map((row) => ({ question: row.question, answer: row.answer })),
    metaTitle: doc.metaTitle,
    metaDescription: doc.metaDescription,
  };
}

/** Адреса услуги на всех языках — для маршрутов, hreflang и карты сайта */
export type ServiceRoute = { id: string; slugs: Record<Locale, string> };

export async function getServiceRoutes(): Promise<ServiceRoute[]> {
  const payload = await cms();

  /*
   * Четыре коротких запроса вместо одного с `locale: "all"`: там локализованные
   * поля приходят объектом, которого нет в сгенерированных типах, и пришлось бы
   * ломать типизацию ради одной выборки. Запросы уходят в момент сборки.
   */
  const perLocale = await Promise.all(
    routing.locales.map(async (locale) => {
      const { docs } = await payload.find({
        collection: "services",
        locale,
        sort: "order",
        limit: 100,
        depth: 0,
      });
      return { locale, docs };
    }),
  );

  const base = perLocale.find((entry) => entry.locale === routing.defaultLocale)?.docs ?? [];

  return base.map((doc) => ({
    id: String(doc.id),
    slugs: Object.fromEntries(
      perLocale.map(({ locale, docs }) => [
        locale,
        docs.find((item) => item.id === doc.id)?.slug ?? doc.slug,
      ]),
    ) as Record<Locale, string>,
  }));
}

/** Блок «Как это проходит» — общий для всех страниц услуг */
export async function getServiceSteps(locale: Locale): Promise<{ title: string; text: string }[]> {
  const payload = await cms();
  const global = await payload.findGlobal({ slug: "service-steps", locale, depth: 0 });

  return (global.steps ?? []).map((step) => ({ title: step.title, text: step.text }));
}

/** Контакты в том виде, в каком их берут ссылки и кнопки */
export type SiteContacts = {
  /** Как показывать: «+351 969 255 579» */
  phone: string;
  phoneHref: string;
  whatsappHref: string;
  /** Как показывать: «@PavelKyryliuk». Пусто — Telegram не выводим */
  telegram: string;
  telegramHref: string;
};

export type SiteSettings = {
  contacts: SiteContacts;
  /** Пустые поля на сайт не выходят: реквизитов может ещё не быть */
  company: { name: string; legalName: string; taxId: string; address: string };
  /** Строка под логотипом в подвале */
  tagline: string;
  labels: SiteLabels;
};

/** Подписи, общие для многих страниц: заголовки блоков фото и видео, плитки «Смотреть все» */
export type SiteLabels = {
  photosTitle: string;
  videosTitle: string;
  seeAll: string;
  allPhotos: string;
  allVideos: string;
  allWorks: string;
};

/** Оставляет только цифры и «+»: из «+351 969 255 579» получается «+351969255579» */
function digits(value: string): string {
  return value.replace(/[^\d+]/g, "");
}

/**
 * Настройки сайта: контакты, реквизиты, подпись в подвале.
 *
 * Ссылки собираются здесь, а не в админке: заказчик пишет номер так, как его
 * читает человек, а `tel:`, `wa.me` и `t.me` — забота кода. `cache` — потому что
 * контакты нужны почти каждому блоку страницы, а запрос в базу нужен один.
 */
export const getSettings = cache(async (locale: Locale): Promise<SiteSettings> => {
  const payload = await cms();
  const settings = await payload.findGlobal({ slug: "settings", locale, depth: 0 });

  // на пустой базе (первый деплой) блок ещё не сохранён — говорим об этом прямо,
  // иначе страница падает где-то внутри со словами про undefined
  if (!settings.phone) {
    throw new Error("Настройки сайта пустые: заполните их в админке или запустите `npm run seed`");
  }

  const phone = settings.phone;
  // отдельного номера WhatsApp может не быть — тогда пишем на тот же телефон
  const whatsapp = settings.whatsapp?.trim() || phone;
  // в админке могут написать и «@имя», и ссылку целиком — принимаем оба вида
  const telegram = (settings.telegram ?? "")
    .trim()
    .replace(/^https?:\/\/t\.me\//i, "")
    .replace(/^@/, "");

  return {
    contacts: {
      phone,
      phoneHref: `tel:${digits(phone)}`,
      whatsappHref: `https://wa.me/${digits(whatsapp).replace("+", "")}`,
      telegram: telegram ? `@${telegram}` : "",
      telegramHref: telegram ? `https://t.me/${telegram}` : "",
    },
    company: {
      name: settings.name,
      legalName: settings.legalName ?? "",
      taxId: settings.taxId ?? "",
      address: settings.address ?? "",
    },
    tagline: settings.tagline,
    labels: settings.labels,
  };
});

/** Тексты страницы контактов; сами контакты приходят из настроек сайта */
export type ContactsContent = {
  meta: { title: string; description: string };
  title: string;
  lead: string;
  channelsTitle: string;
  formTitle: string;
  scheduleTitle: string;
  scheduleText: string;
  languagesTitle: string;
  languagesText: string;
};

/** `cache` — заголовок страницы нужен ещё и подвалу, а запрос нужен один */
export const getContactsPage = cache(async (locale: Locale): Promise<ContactsContent> => {
  const payload = await cms();
  const page = await payload.findGlobal({ slug: "contacts-page", locale, depth: 0 });

  return {
    meta: { title: page.meta.title, description: page.meta.description },
    title: page.title,
    lead: page.lead,
    channelsTitle: page.channelsTitle,
    formTitle: page.formTitle,
    scheduleTitle: page.scheduleTitle,
    scheduleText: page.scheduleText,
    languagesTitle: page.languagesTitle,
    languagesText: page.languagesText,
  };
});

/** Тексты страницы «О компании» */
export type AboutContent = {
  meta: { title: string; description: string };
  title: string;
  lead: string;
  paragraphs: string[];
  facts: { title: string; text: string }[];
  teamTitle: string;
  teamText: string;
};

export async function getAboutPage(locale: Locale): Promise<AboutContent> {
  const payload = await cms();
  const page = await payload.findGlobal({ slug: "about-page", locale, depth: 0 });

  return {
    meta: { title: page.meta.title, description: page.meta.description },
    title: page.title,
    lead: page.lead,
    paragraphs: (page.paragraphs ?? []).map((row) => row.text),
    facts: (page.facts ?? []).map((row) => ({ title: row.title, text: row.text })),
    teamTitle: page.teamTitle,
    teamText: page.teamText,
  };
}

/**
 * Добирает список до `count` из запасного: у услуги своих кадров или роликов может
 * быть меньше, чем мест в превью, — тогда ряд дополняют общие, без повторов.
 */
export function topUp<T extends { id: string }>(own: T[], spare: T[], count: number): T[] {
  const seen = new Set(own.map((item) => item.id));
  return [...own, ...spare.filter((item) => !seen.has(item.id))].slice(0, count);
}
