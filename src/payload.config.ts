import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { ru } from "@payloadcms/translations/languages/ru";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig, type CollectionConfig, type GlobalConfig } from "payload";
import sharp from "sharp";
import { Cities } from "./collections/Cities";
import { Faq } from "./collections/Faq";
import { Media } from "./collections/Media";
import { Reviews } from "./collections/Reviews";
import { Services } from "./collections/Services";
import { Users } from "./collections/Users";
import { Videos } from "./collections/Videos";
import { AboutPage } from "./globals/AboutPage";
import { ContactsPage } from "./globals/ContactsPage";
import { Home } from "./globals/Home";
import { ServiceSteps } from "./globals/ServiceSteps";
import { Settings } from "./globals/Settings";
import { Stats } from "./globals/Stats";
import { DEMO_MODE, demoCollection, demoDbUrl, demoGlobal } from "./demo";

/**
 * Админка Payload живёт внутри этого же приложения, на `/admin`.
 *
 * Внутри конфига и коллекций пути относительные, без алиаса `@/`: этот файл читает
 * не только сборщик Next, но и собственный CLI Payload (`payload generate:types`),
 * а он про алиасы проекта не знает.
 */
const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Хранилище загруженных файлов. Без ключей R2 всё лежит на диске в
 * `public/uploads` — так работает разработка. На Vercel диск не переживает
 * деплой, поэтому там файлы уходят в Cloudflare R2, а раздаёт их по-прежнему
 * Payload: публичный доступ к бакету не нужен.
 *
 * Ключи — либо все четыре, либо ни одного. Половина ключей — не повод молча
 * писать на диск: фотография «загрузится», а после деплоя пропадёт, и искать
 * причину придётся долго. Поэтому неполный набор — сразу ошибка.
 *
 * Сам плагин подключён всегда, а включается по ключам. Он регистрирует в
 * админке свой компонент, и карта компонентов (`importMap.js`) должна быть
 * одинаковой с R2 и без: иначе карта, пересобранная на машине без ключей,
 * сломала бы админку на боевом.
 */
function fileStorage() {
  const bucket = process.env.R2_BUCKET ?? "";
  const endpoint = process.env.R2_ENDPOINT ?? "";
  const accessKeyId = process.env.R2_ACCESS_KEY_ID ?? "";
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY ?? "";

  const given = [bucket, endpoint, accessKeyId, secretAccessKey].filter(Boolean).length;

  if (given > 0 && given < 4) {
    throw new Error(
      `Ключи R2 заданы не все (${given} из 4). Нужны R2_BUCKET, R2_ENDPOINT, ` +
        "R2_ACCESS_KEY_ID и R2_SECRET_ACCESS_KEY — или ни одного, тогда файлы лягут на диск.",
    );
  }

  return s3Storage({
    enabled: given === 4,
    collections: { media: true, videos: true },
    /*
     * Файл летит из браузера прямо в R2, минуя сервер. Иначе загрузка упрётся в
     * предел Vercel на тело запроса — 4,5 МБ: не пройдёт ни ролик, ни снимок с
     * телефона. Нужна настройка CORS у бакета, см. docs/accounts.md.
     */
    clientUploads: true,
    bucket,
    config: {
      endpoint,
      region: "auto",
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
    },
  });
}

/**
 * Общие правила админки для всех разделов — чтобы не повторять их в каждом.
 *
 * — Без вкладки «API»: это адрес для программистов, заказчику он ни к чему,
 *   а нажать на него случайно можно.
 * — Галочки в таблицах — «Да» и «Нет» на цветной плашке вместо «правда» и «ложь».
 */
function friendlyCollection(collection: CollectionConfig): CollectionConfig {
  return {
    ...collection,
    admin: { ...collection.admin, hideAPIURL: true },
    fields: collection.fields.map((field) =>
      field.type === "checkbox"
        ? {
            ...field,
            admin: {
              ...field.admin,
              components: {
                ...field.admin?.components,
                Cell: "/components/admin/BoolCell#BoolCell",
              },
            },
          }
        : field,
    ),
  };
}

function friendlyGlobal(global: GlobalConfig): GlobalConfig {
  return { ...global, admin: { ...global.admin, hideAPIURL: true } };
}

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: { baseDir: path.resolve(dirname) },
    meta: {
      titleSuffix: " — Car-Go!",
      icons: [{ rel: "icon", type: "image/svg+xml", url: "/icon.svg" }],
    },
    components: {
      // переключатель темы там же, где на сайте: справа вверху, а не в глубине профиля
      actions: ["/components/admin/ThemeSwitch#ThemeSwitch"],
      // кто вошёл — вверху бокового меню, а не кнопкой-аватаркой в углу
      beforeNavLinks: ["/components/admin/NavProfile#NavProfile"],
      // выход — последним пунктом меню, под настройками
      afterNavLinks: ["/components/admin/NavLogout#NavLogout"],
      // памятка на входе: где что лежит и почему правка не сразу на сайте
      beforeDashboard: ["/components/admin/DemoNote#DemoNote", "/components/admin/Hints#Hints"],
      // знак заказчика вместо логотипа Payload: на экране входа и в боковой панели
      graphics: {
        Logo: "/components/admin/Logo#Logo",
        Icon: "/components/admin/Icon#Icon",
      },
    },
  },
  collections: [Services, Cities, Media, Videos, Reviews, Faq, Users]
    .map(friendlyCollection)
    .map(demoCollection),
  globals: [Home, AboutPage, ContactsPage, Stats, ServiceSteps, Settings]
    .map(friendlyGlobal)
    .map(demoGlobal),
  /**
   * Те же четыре языка, что и на сайте, с тем же основным.
   * `fallback` — чтобы пустое поле в ru не оставляло дыру: подставится португальский.
   */
  localization: {
    locales: [
      { code: "pt", label: "Португальский" },
      { code: "en", label: "Английский" },
      { code: "ru", label: "Русский" },
      { code: "uk", label: "Украинский" },
    ],
    defaultLocale: "pt",
    fallback: true,
  },
  /**
   * Админка только на русском. Не «по умолчанию русский», а единственный язык:
   * заказчик по-английски не читает, а выбор языка в профиле — ещё одна кнопка,
   * которой можно случайно всё переключить обратно.
   *
   * Поверх встроенного перевода идут свои формулировки: в готовом переводе
   * местами остаётся жаргон («локаль», «текущий проект» вместо черновика),
   * а админкой пользуется человек, который не работает с сайтами.
   */
  i18n: {
    supportedLanguages: { ru },
    fallbackLanguage: "ru",
    translations: {
      ru: {
        general: {
          locale: "Язык",
          email: "Почта",
          emailAddress: "Почта",
          locales: "Языки",
          allLocales: "Все языки",
          dashboard: "Обзор",
          globals: "Блоки сайта",
          payloadSettings: "Настройки админки",
          createNew: "Добавить",
          createNewLabel: "Добавить: {{label}}",
          updatedAt: "Изменено",
          createdAt: "Создано",
          updatedSuccessfully: "Сохранено.",
          deletedSuccessfully: "Удалено.",
          descending: "Сначала новые",
          ascending: "Сначала старые",
          viewReadOnly: "Только просмотр",
          noResults: "Здесь пока пусто. Нажмите «Добавить», чтобы создать первую запись.",
          item: "Запись",
          items: "записи",
          none: "Нет",
          moreOptions: "Ещё",
          document: "Запись",
          documents: "Записи",
          // галочка в фильтрах и таблицах: по умолчанию «правда» и «ложь»
          true: "Да",
          false: "Нет",
          // пустая ячейка таблицы: вместо «Без метки» — просто прочерк
          noLabel: "—",
        },
        version: {
          currentDraft: "Текущий черновик",
          publish: "Опубликовать",
          saveDraft: "Сохранить черновик",
          versions: "История правок",
          restoreThisVersion: "Вернуть эту версию",
          showLocales: "Показать языки:",
          schedulePublish: "Отложенная публикация",
          draftHasPublishedVersion: "Черновик (на сайте пока прошлая версия)",
          modifiedOnly: "Только изменённые",
          showingVersionsFor: "История правок:",
          selectVersionToCompare: "Выберите версию для сравнения",
        },
        authentication: {
          account: "Мой профиль",
          authenticated: "Вход выполнен",
          apiKey: "Ключ API",
        },
        localization: {
          copyTo: "Скопировать в",
          copyToLocale: "Скопировать в другой язык",
          localeToPublish: "Язык для публикации",
          selectLocaleToCopy: "Выберите язык",
          cannotCopySameLocale: "Нельзя скопировать в тот же язык",
        },
      },
    },
  },
  editor: lexicalEditor(),
  /*
   * Схему базы в разработке Payload подгоняет сам (`push`), и это удобно, пока
   * база своя. На боевой так нельзя: один неудачный автопатч — и данные
   * заказчика поехали. Там схему меняют только миграции из `src/migrations`.
   */
  // демо: своя база-файл внутри деплоя, боевая база заказчика не используется
  db: DEMO_MODE
    ? sqliteAdapter({
        client: { url: demoDbUrl() },
        push: process.env.DEMO_SEEDING === "1",
      })
    : postgresAdapter({
        pool: { connectionString: process.env.DATABASE_URI ?? "" },
        push: process.env.NODE_ENV !== "production",
        migrationDir: path.resolve(dirname, "migrations"),
      }),
  secret: process.env.PAYLOAD_SECRET ?? "",
  // ресайз и сжатие загруженных картинок — тем же sharp, что и в медиа-конвейере
  sharp,
  plugins: [fileStorage()],
  // сайт ходит в контент локальным API, отдельный GraphQL-слой только увеличил бы поверхность
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
