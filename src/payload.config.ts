import path from "path";
import { fileURLToPath } from "url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Cities } from "./collections/Cities";
import { Faq } from "./collections/Faq";
import { Media } from "./collections/Media";
import { Reviews } from "./collections/Reviews";
import { Services } from "./collections/Services";
import { Users } from "./collections/Users";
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
    // знак заказчика вместо логотипа Payload: на экране входа и в боковой панели
    components: {
      graphics: {
        Logo: "/components/admin/Logo#Logo",
        Icon: "/components/admin/Icon#Icon",
      },
    },
  },
  collections: [Users, Media, Services, Reviews, Faq, Cities],
  globals: [Home, Stats, ServiceSteps, Settings],
  /**
   * Те же четыре языка, что и на сайте, с тем же основным.
   * `fallback` — чтобы пустое поле в ru не оставляло дыру: подставится португальский.
   */
  localization: {
    locales: [
      { code: "pt", label: "Português" },
      { code: "en", label: "English" },
      { code: "ru", label: "Русский" },
      { code: "uk", label: "Українська" },
    ],
    defaultLocale: "pt",
    fallback: true,
  },
  // язык самой админки: заказчику русский, переключить можно в своём профиле
  i18n: { fallbackLanguage: "ru" },
  editor: lexicalEditor(),
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URI ?? "" } }),
  secret: process.env.PAYLOAD_SECRET ?? "",
  // ресайз и сжатие загруженных картинок — тем же sharp, что и в медиа-конвейере
  sharp,
  // сайт ходит в контент локальным API, отдельный GraphQL-слой только увеличил бы поверхность
  graphQL: { disable: true },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
