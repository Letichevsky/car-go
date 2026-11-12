import path from "path";
import { fileURLToPath } from "url";
import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Ролики с объектов: страница работ, страницы услуг и карточка на главной.
 *
 * Отдельный раздел, а не та же медиатека: у фотографии своя обработка (sharp
 * режет её на размеры), у ролика — своя, и поля у них разные. Пережимать видео
 * на сервере нечем — на хостинге нет ffmpeg, — поэтому сайт показывает файл
 * как загружен. Ролик из WhatsApp уже сжат и подходит как есть; свои ролики
 * разработчик готовит командой `npm run import:videos`.
 *
 * Обложка — обычная фотография из медиатеки: её сайт отдаёт в AVIF/WebP и
 * держит место кадра, пока сам ролик не нужен. Без обложки браузер покажет
 * первый кадр ролика.
 */
export const Videos: CollectionConfig = {
  slug: "videos",
  labels: { singular: "Видео", plural: "Видео" },
  admin: {
    group: "Материалы",
    useAsTitle: "title",
    defaultColumns: ["filename", "title", "showOnHome", "inGallery", "order"],
    description:
      "Ролики с объектов: страница работ, страницы услуг, карточка на главной. Лучше MP4 — например, присланный через WhatsApp.",
  },
  access: { read: () => true },
  upload: {
    staticDir: path.resolve(dirname, "../../public/uploads/video"),
    mimeTypes: ["video/mp4", "video/quicktime", "video/webm"],
  },
  fields: [
    {
      name: "title",
      type: "text",
      localized: true,
      label: "Подпись",
      admin: { description: "Что происходит в ролике. Видна под ним и нужна для поиска" },
    },
    {
      name: "poster",
      type: "upload",
      relationTo: "media",
      label: "Обложка",
      admin: {
        description:
          "Кадр, который виден до нажатия «смотреть». Пусто — покажем первый кадр ролика",
      },
    },
    {
      name: "services",
      type: "relationship",
      relationTo: "services",
      hasMany: true,
      label: "Для каких услуг",
      admin: { description: "Ролик встанет на страницы этих услуг" },
    },
    {
      name: "showOnHome",
      type: "checkbox",
      defaultValue: false,
      label: "Показывать на главной",
      admin: {
        description:
          "В карточке «Видео с объектов». Отмеченных несколько — покажется первый по порядку",
      },
    },
    {
      name: "team",
      type: "checkbox",
      defaultValue: false,
      label: "В кадре команда",
      admin: {
        description: "Такие ролики идут первыми на странице «О компании», в блоке с командой",
      },
    },
    {
      name: "inGallery",
      type: "checkbox",
      defaultValue: true,
      label: "Показывать на странице работ",
    },
    {
      name: "order",
      type: "number",
      label: "Порядок",
      admin: { description: "Чем меньше число, тем раньше ролик" },
    },
  ],
  hooks: {
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
};
