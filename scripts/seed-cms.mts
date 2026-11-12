/**
 * Первичное наполнение админки: переносит в базу то, что раньше лежало в коде.
 *
 * Источник — файлы `content/seed/*.json` с текстами сразу на четырёх языках.
 * Они же понадобятся для боевой базы: там админка стартует пустой, и наполнить
 * её нужно тем же содержимым, что видит посетитель сейчас.
 *
 *   npm run seed              заполнит пустые коллекции, непустые не тронет
 *   npm run seed -- --force   сотрёт эти коллекции и зальёт заново
 */
import { readFileSync } from "node:fs";
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

const extra = ["en", "ru", "uk"] as const;
type Extra = (typeof extra)[number];
/** Значение на всех языках: португальский — основной, остальные дописываются следом */
type Translated<T = string> = { pt: T } & Record<Extra, T>;

type SeedFaq = { order: number; question: Translated; answer: Translated };
type SeedCity = {
  name: string;
  order: number;
  slug: Translated;
  districts: string[];
  pageTitle: Translated;
  lead: Translated;
  paragraphs: Translated<string[]>;
  features: Translated<Pair[]>;
  metaTitle: Translated;
  metaDescription: Translated;
};
type SeedStats = {
  items: {
    value: number;
    suffix: string;
    countFrom: number;
    accent: boolean;
    label: Translated;
  }[];
};
type SeedService = {
  order: number;
  icon: "home" | "key" | "office" | "box" | "tools" | "truck" | "cart" | "movers";
  photos: "team" | "process" | "packing" | "assembly" | "result";
  slug: Translated;
  title: Translated;
  cardText: Translated;
  pageTitle: Translated;
  lead: Translated;
  metaTitle: Translated;
  metaDescription: Translated;
  includes: Translated<string[]>;
  faq: Translated<{ question: string; answer: string }[]>;
};
type SeedSteps = { steps: Translated<{ title: string; text: string }[]> };
type SeedAboutPage = {
  title: Translated;
  lead: Translated;
  paragraphs: Translated<string[]>;
  facts: Translated<Pair[]>;
  teamTitle: Translated;
  teamText: Translated;
  meta: { title: Translated; description: Translated };
};
type SeedContactsPage = {
  title: Translated;
  lead: Translated;
  channelsTitle: Translated;
  formTitle: Translated;
  scheduleTitle: Translated;
  scheduleText: Translated;
  languagesTitle: Translated;
  languagesText: Translated;
  meta: { title: Translated; description: Translated };
};
type SeedSettings = {
  phone: string;
  whatsapp: string;
  telegram: string;
  name: string;
  legalName: string;
  taxId: string;
  address: string;
  tagline: Translated;
  labels: {
    photosTitle: Translated;
    videosTitle: Translated;
    seeAll: Translated;
    allPhotos: Translated;
    allVideos: Translated;
    allWorks: Translated;
  };
};
type Pair = { title: string; text: string };
type SeedCard = { title: Translated; text: Translated };
type SeedHome = {
  meta: { title: Translated; description: Translated };
  hero: { eyebrow: Translated; title: Translated; subtitle: Translated };
  price: {
    title: Translated;
    text: Translated;
    includes: Translated<string[]>;
    rows: Translated<{ label: string; value: string; accent: boolean }[]>;
    note: Translated;
  };
  services: { heading: Translated; tagline: Translated; subtitle: Translated };
  works: { title: Translated; subtitle: Translated };
  about: {
    title: Translated;
    subtitle: Translated;
    text: Translated;
    facts: Translated<Pair[]>;
    photosCard: SeedCard;
    videoCard: SeedCard;
  };
  how: { title: Translated; subtitle: Translated; steps: Translated<Pair[]> };
  why: { title: Translated; subtitle: Translated; items: Translated<Pair[]> };
  reviews: { title: Translated; subtitle: Translated };
  promise: {
    title: Translated;
    paragraphs: Translated<string[]>;
    points: Translated<string[]>;
    hint: Translated;
  };
  cta: { title: Translated; paragraphs: Translated<string[]>; hint: Translated };
  areas: {
    heading: Translated;
    lead: Translated<string[]>;
    all: Translated;
    note: Translated;
    otherCityTitle: Translated;
    otherCityText: Translated;
    title: Translated;
  };
};

function read<T>(name: string): T {
  return JSON.parse(readFileSync(`content/seed/${name}.json`, "utf8")) as T;
}

const force = process.argv.includes("--force");

/*
 * Наполнение сразу публикуем. У коллекций и блоков включены черновики, а без
 * явного статуса Payload сохраняет черновик — на пустой боевой базе сайт
 * оказался бы без единого опубликованного текста.
 */
const live = { _status: "published" } as const;
const payload = await getPayload({ config });

// ——— частые вопросы ———
const faqSeed = read<SeedFaq[]>("faq");
const faqCount = (await payload.count({ collection: "faq" })).totalDocs;

if (faqCount > 0 && !force) {
  console.log(`вопросы: пропущено, в базе уже ${faqCount}`);
} else {
  if (force) {
    await payload.delete({ collection: "faq", where: {} });
  }
  for (const item of faqSeed) {
    const doc = await payload.create({
      collection: "faq",
      locale: "pt",
      data: { order: item.order, question: item.question.pt, answer: item.answer.pt, ...live },
    });
    for (const locale of extra) {
      await payload.update({
        collection: "faq",
        id: doc.id,
        locale,
        data: { question: item.question[locale], answer: item.answer[locale], ...live },
      });
    }
  }
  console.log(`вопросы: залито ${faqSeed.length}`);
}

/*
 * ——— города ———
 *
 * Единственный раздел, который не пропускает непустую коллекцию, а дописывает:
 * у городов появились свои страницы, и в базу, где города уже заведены, тексты
 * иначе было бы не занести. Ищем по названию: нашли — обновляем, нет — заводим.
 */
const citiesSeed = read<SeedCity[]>("cities");

if (force) {
  await payload.delete({ collection: "cities", where: {} });
}

let citiesCreated = 0;
let citiesUpdated = 0;

for (const city of citiesSeed) {
  const { docs } = await payload.find({
    collection: "cities",
    where: { name: { equals: city.name } },
    limit: 1,
    depth: 0,
  });

  // районы не локализуются, поэтому уходят вместе с основным языком
  const base = {
    name: city.name,
    order: city.order,
    districts: city.districts.map((name) => ({ name })),
    slug: city.slug.pt,
    pageTitle: city.pageTitle.pt,
    lead: city.lead.pt,
    paragraphs: city.paragraphs.pt.map((text) => ({ text })),
    features: city.features.pt,
    metaTitle: city.metaTitle.pt,
    metaDescription: city.metaDescription.pt,
    ...live,
  };

  const existing = docs[0];
  const doc = existing
    ? await payload.update({ collection: "cities", id: existing.id, locale: "pt", data: base })
    : await payload.create({ collection: "cities", locale: "pt", data: base });

  if (existing) {
    citiesUpdated += 1;
  } else {
    citiesCreated += 1;
  }

  for (const locale of extra) {
    await payload.update({
      collection: "cities",
      id: doc.id,
      locale,
      data: {
        slug: city.slug[locale],
        pageTitle: city.pageTitle[locale],
        lead: city.lead[locale],
        paragraphs: city.paragraphs[locale].map((text) => ({ text })),
        features: city.features[locale],
        metaTitle: city.metaTitle[locale],
        metaDescription: city.metaDescription[locale],
        ...live,
      },
    });
  }
}

console.log(`города: обновлено ${citiesUpdated}, заведено ${citiesCreated}`);

// ——— услуги ———
const servicesSeed = read<SeedService[]>("services");
const servicesCount = (await payload.count({ collection: "services" })).totalDocs;

if (servicesCount > 0 && !force) {
  console.log(`услуги: пропущено, в базе уже ${servicesCount}`);
} else {
  if (force) {
    await payload.delete({ collection: "services", where: {} });
  }
  for (const item of servicesSeed) {
    const doc = await payload.create({
      collection: "services",
      locale: "pt",
      data: {
        order: item.order,
        icon: item.icon,
        photos: item.photos,
        slug: item.slug.pt,
        title: item.title.pt,
        cardText: item.cardText.pt,
        pageTitle: item.pageTitle.pt,
        lead: item.lead.pt,
        metaTitle: item.metaTitle.pt,
        metaDescription: item.metaDescription.pt,
        includes: item.includes.pt.map((line) => ({ line })),
        faq: item.faq.pt,
        ...live,
      },
    });

    for (const locale of extra) {
      await payload.update({
        collection: "services",
        id: doc.id,
        locale,
        data: {
          slug: item.slug[locale],
          title: item.title[locale],
          cardText: item.cardText[locale],
          pageTitle: item.pageTitle[locale],
          lead: item.lead[locale],
          metaTitle: item.metaTitle[locale],
          metaDescription: item.metaDescription[locale],
          includes: item.includes[locale].map((line) => ({ line })),
          faq: item.faq[locale],
          ...live,
        },
      });
    }
  }
  console.log(`услуги: залито ${servicesSeed.length}`);
}

// ——— шаги на страницах услуг ———
const stepsSeed = read<SeedSteps>("service-steps");
const currentSteps = await payload.findGlobal({ slug: "service-steps" });

if ((currentSteps.steps?.length ?? 0) > 0 && !force) {
  console.log(`шаги услуг: пропущено, в базе уже ${currentSteps.steps?.length}`);
} else {
  // массив локализован целиком, поэтому у каждого языка свой набор строк
  await payload.updateGlobal({
    slug: "service-steps",
    locale: "pt",
    data: { steps: stepsSeed.steps.pt, ...live },
  });
  for (const locale of extra) {
    await payload.updateGlobal({
      slug: "service-steps",
      locale,
      data: { steps: stepsSeed.steps[locale], ...live },
    });
  }
  console.log(`шаги услуг: залито ${stepsSeed.steps.pt.length}`);
}

// ——— тексты главной ———
const homeSeed = read<SeedHome>("home");
// подписи карточек «Фотографии» и «Видео»; обложки выбирают в админке
const homeCards = (locale: "pt" | Extra) => ({
  photosCard: {
    title: homeSeed.about.photosCard.title[locale],
    text: homeSeed.about.photosCard.text[locale],
  },
  videoCard: {
    title: homeSeed.about.videoCard.title[locale],
    text: homeSeed.about.videoCard.text[locale],
  },
});
const currentHome = await payload.findGlobal({ slug: "home" });

if (currentHome.hero?.title && !force) {
  console.log("главная: пропущено, тексты уже в базе");
} else {
  // все поля блока локализованы, поэтому каждый язык заливается целиком
  for (const locale of ["pt", ...extra] as const) {
    const lines = (rows: string[]) => rows.map((text) => ({ text }));
    await payload.updateGlobal({
      slug: "home",
      locale,
      data: {
        meta: {
          title: homeSeed.meta.title[locale],
          description: homeSeed.meta.description[locale],
        },
        hero: {
          eyebrow: homeSeed.hero.eyebrow[locale],
          title: homeSeed.hero.title[locale],
          subtitle: homeSeed.hero.subtitle[locale],
        },
        price: {
          title: homeSeed.price.title[locale],
          text: homeSeed.price.text[locale],
          includes: lines(homeSeed.price.includes[locale]),
          rows: homeSeed.price.rows[locale],
          note: homeSeed.price.note[locale],
        },
        services: {
          heading: homeSeed.services.heading[locale],
          tagline: homeSeed.services.tagline[locale],
          subtitle: homeSeed.services.subtitle[locale],
        },
        works: { title: homeSeed.works.title[locale], subtitle: homeSeed.works.subtitle[locale] },
        about: {
          title: homeSeed.about.title[locale],
          subtitle: homeSeed.about.subtitle[locale],
          text: homeSeed.about.text[locale],
          facts: homeSeed.about.facts[locale],
          ...homeCards(locale),
        },
        how: {
          title: homeSeed.how.title[locale],
          subtitle: homeSeed.how.subtitle[locale],
          steps: homeSeed.how.steps[locale],
        },
        why: {
          title: homeSeed.why.title[locale],
          subtitle: homeSeed.why.subtitle[locale],
          items: homeSeed.why.items[locale],
        },
        reviews: {
          title: homeSeed.reviews.title[locale],
          subtitle: homeSeed.reviews.subtitle[locale],
        },
        promise: {
          title: homeSeed.promise.title[locale],
          paragraphs: lines(homeSeed.promise.paragraphs[locale]),
          points: lines(homeSeed.promise.points[locale]),
          hint: homeSeed.promise.hint[locale],
        },
        cta: {
          title: homeSeed.cta.title[locale],
          paragraphs: lines(homeSeed.cta.paragraphs[locale]),
          hint: homeSeed.cta.hint[locale],
        },
        areas: {
          heading: homeSeed.areas.heading[locale],
          lead: lines(homeSeed.areas.lead[locale]),
          all: homeSeed.areas.all[locale],
          note: homeSeed.areas.note[locale],
          otherCityTitle: homeSeed.areas.otherCityTitle[locale],
          otherCityText: homeSeed.areas.otherCityText[locale],
          title: homeSeed.areas.title[locale],
        },
        ...live,
      },
    });
  }
  console.log("главная: тексты залиты на четырёх языках");
}

/*
 * Подписи карточек появились позже остальных текстов главной: в базе, где тексты
 * уже есть, дописываем только их. Остальные поля блока Payload не трогает —
 * незаданное в `data` остаётся как было.
 */
const savedHome = await payload.findGlobal({ slug: "home", locale: "pt" });
if (!savedHome.about?.photosCard?.title) {
  for (const locale of ["pt", ...extra] as const) {
    await payload.updateGlobal({
      slug: "home",
      locale,
      data: { about: { ...homeCards(locale) }, ...live },
    });
  }
  console.log("главная: дописаны подписи карточек фото и видео");
}

// ——— полоса цифр ———
const statsSeed = read<SeedStats>("stats");
const currentStats = await payload.findGlobal({ slug: "stats" });

if ((currentStats.items?.length ?? 0) > 0 && !force) {
  console.log(`цифры: пропущено, в базе уже ${currentStats.items?.length}`);
} else {
  await payload.updateGlobal({
    slug: "stats",
    locale: "pt",
    data: {
      items: statsSeed.items.map((item) => ({
        value: item.value,
        suffix: item.suffix,
        countFrom: item.countFrom,
        accent: item.accent,
        label: item.label.pt,
      })),
      ...live,
    },
  });

  /*
   * Переводы дописываем поверх сохранённых строк: у этого массива локализована
   * только подпись, поэтому строки нужно слать с их `id` — иначе Payload решит,
   * что это новые строки, и у каждого языка окажется свой набор цифр.
   */
  const saved = await payload.findGlobal({ slug: "stats", locale: "pt" });
  for (const locale of extra) {
    await payload.updateGlobal({
      slug: "stats",
      locale,
      data: {
        items: (saved.items ?? []).map((row, index) => ({
          ...row,
          label: statsSeed.items[index].label[locale],
        })),
        ...live,
      },
    });
  }
  console.log(`цифры: залито ${statsSeed.items.length}`);
}

// ——— настройки сайта ———
const settingsSeed = read<SeedSettings>("settings");
// общие подписи блоков фото и видео на одном языке
const settingsLabels = (locale: "pt" | Extra) => {
  const { labels } = settingsSeed;
  return {
    photosTitle: labels.photosTitle[locale],
    videosTitle: labels.videosTitle[locale],
    seeAll: labels.seeAll[locale],
    allPhotos: labels.allPhotos[locale],
    allVideos: labels.allVideos[locale],
    allWorks: labels.allWorks[locale],
  };
};
const currentSettings = await payload.findGlobal({ slug: "settings" });

if (currentSettings.phone && !force) {
  console.log("настройки: пропущено, контакты уже в базе");
} else {
  // локализована только подпись в подвале, остальное одно на все языки
  await payload.updateGlobal({
    slug: "settings",
    locale: "pt",
    data: {
      phone: settingsSeed.phone,
      whatsapp: settingsSeed.whatsapp,
      telegram: settingsSeed.telegram,
      name: settingsSeed.name,
      legalName: settingsSeed.legalName,
      taxId: settingsSeed.taxId,
      address: settingsSeed.address,
      tagline: settingsSeed.tagline.pt,
      labels: settingsLabels("pt"),
      ...live,
    },
  });
  for (const locale of extra) {
    await payload.updateGlobal({
      slug: "settings",
      locale,
      data: { tagline: settingsSeed.tagline[locale], labels: settingsLabels(locale), ...live },
    });
  }
  console.log("настройки: залиты контакты и подпись в подвале");
}

// общие подписи добавились позже контактов — в заполненной базе дописываем только их
const savedSettings = await payload.findGlobal({ slug: "settings", locale: "pt" });
if (!savedSettings.labels?.seeAll) {
  for (const locale of ["pt", ...extra] as const) {
    await payload.updateGlobal({
      slug: "settings",
      locale,
      data: { labels: settingsLabels(locale), ...live },
    });
  }
  console.log("настройки: дописаны общие подписи");
}

// ——— страница контактов ———
const contactsSeed = read<SeedContactsPage>("contacts-page");
const currentContacts = await payload.findGlobal({ slug: "contacts-page" });

if (currentContacts.title && !force) {
  console.log("страница контактов: пропущено, тексты уже в базе");
} else {
  for (const locale of ["pt", ...extra] as const) {
    await payload.updateGlobal({
      slug: "contacts-page",
      locale,
      data: {
        title: contactsSeed.title[locale],
        lead: contactsSeed.lead[locale],
        channelsTitle: contactsSeed.channelsTitle[locale],
        formTitle: contactsSeed.formTitle[locale],
        scheduleTitle: contactsSeed.scheduleTitle[locale],
        scheduleText: contactsSeed.scheduleText[locale],
        languagesTitle: contactsSeed.languagesTitle[locale],
        languagesText: contactsSeed.languagesText[locale],
        meta: {
          title: contactsSeed.meta.title[locale],
          description: contactsSeed.meta.description[locale],
        },
        ...live,
      },
    });
  }
  console.log("страница контактов: залиты тексты");
}

// ——— страница о компании ———
const aboutSeed = read<SeedAboutPage>("about-page");
const currentAbout = await payload.findGlobal({ slug: "about-page" });

if (currentAbout.title && !force) {
  console.log("страница о компании: пропущено, тексты уже в базе");
} else {
  for (const locale of ["pt", ...extra] as const) {
    await payload.updateGlobal({
      slug: "about-page",
      locale,
      data: {
        title: aboutSeed.title[locale],
        lead: aboutSeed.lead[locale],
        paragraphs: aboutSeed.paragraphs[locale].map((text) => ({ text })),
        facts: aboutSeed.facts[locale],
        teamTitle: aboutSeed.teamTitle[locale],
        teamText: aboutSeed.teamText[locale],
        meta: {
          title: aboutSeed.meta.title[locale],
          description: aboutSeed.meta.description[locale],
        },
        ...live,
      },
    });
  }
  console.log("страница о компании: залиты тексты");
}

process.exit(0);
