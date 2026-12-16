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
    // подписи у роликов чаще пустые — заголовком страницы ролика будет имя файла, а не номер
    useAsTitle: "filename",
    defaultColumns: ["filename", "title", "showOnHome", "inGallery", "order"],
    pagination: { defaultLimit: 50 },
    components: {
      // плитка с обложками вместо таблицы с именами файлов — по имени ролик не узнать
      beforeListTable: ["/components/admin/ListGrid#ListGrid"],
    },
    description:
      "Ролики с объектов: страница работ, страницы услуг, карточка на главной. Лучше MP4 — например, присланный через WhatsApp.",
  },
  access: { read: () => true },
  upload: {
    staticDir: path.resolve(dirname, "../../public/uploads/video"),
    mimeTypes: ["video/mp4", "video/quicktime", "video/webm"],
    /*
     * Превью ролика в списках админки — его обложка. Сам Payload умеет показывать
     * только картинки, а у ролика без обложки вместо кадра был бы пустой значок.
     */
    adminThumbnail: ({ doc }) => (typeof doc.posterThumb === "string" ? doc.posterThumb : null),
  },
  fields: [
    {
      name: "preview",
      type: "ui",
      admin: { components: { Field: "/components/admin/VideoPreview#VideoPreview" } },
    },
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
      // адрес маленькой копии обложки — для превью в админке; заполняется сам
      name: "posterThumb",
      type: "text",
      admin: { hidden: true },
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
    beforeChange: [
      async ({ data, req }) => {
        // обложку не трогали — превью остаётся прежним
        if (!("poster" in data)) return data;
        const id = typeof data.poster === "object" && data.poster ? data.poster.id : data.poster;
        if (!id) return { ...data, posterThumb: null };
        const poster = await req.payload.findByID({
          collection: "media",
          id,
          depth: 0,
          req,
          disableErrors: true,
        });
        return { ...data, posterThumb: poster?.sizes?.thumb?.url ?? poster?.url ?? null };
      },
    ],
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
};
