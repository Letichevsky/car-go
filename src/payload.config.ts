import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { ru } from "@payloadcms/translations/languages/ru";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Cities } from "./collections/Cities";
import { Faq } from "./collections/Faq";
import { Media } from "./collections/Media";
import { Reviews } from "./collections/Reviews";
import { Services } from "./collections/Services";
import { Users } from "./collections/Users";
import { AboutPage } from "./globals/AboutPage";
import { ContactsPage } from "./globals/ContactsPage";
import { Home } from "./globals/Home";
import { ServiceSteps } from "./globals/ServiceSteps";
import { Settings } from "./globals/Settings";
import { Stats } from "./globals/Stats";

/**
 * Админка Payload живёт внутри этого же приложения, на `/admin`.
 *
 * Внутри конфига и коллекций пути относительные, без алиаса `@/`: этот файл читает
 * не только сборщик Next, но и собственный CLI Payload (`payload generate:types`),
 * а он про алиасы проекта не знает.
 */
const dirname = path.dirname(fileURLToPath(import.meta.url));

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
      beforeDashboard: ["/components/admin/Hints#Hints"],
      // знак заказчика вместо логотипа Payload: на экране входа и в боковой панели
      graphics: {
        Logo: "/components/admin/Logo#Logo",
        Icon: "/components/admin/Icon#Icon",
      },
    },
  },
  collections: [Services, Cities, Media, Reviews, Faq, Users],
  globals: [Home, AboutPage, ContactsPage, Stats, ServiceSteps, Settings],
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
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI ?? "" } }),
  secret: process.env.PAYLOAD_SECRET ?? "",
  // ресайз и сжатие загруженных картинок — тем же sharp, что и в медиа-конвейере
  sharp,
  // сайт ходит в контент локальным API, отдельный GraphQL-слой только увеличил бы поверхность
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
