import path from "path";
import { fileURLToPath } from "url";
import type { CollectionConfig } from "payload";
import sharp from "sharp";
import { revalidateSite } from "../lib/revalidate";

const dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Медиатека: всё, что видно на сайте из фотографий.
 *
 * Загруженный кадр режет сам Payload через sharp — тот же инструмент, что и в
 * конвейере (§6 журнала). На каждый размер по два файла: AVIF для тех браузеров,
 * что его понимают, и WebP для остальных.
 *
 * Файлы пока ложатся в `public/uploads` на диск. Для боевого хостинга нужен
 * адаптер внешнего хранилища (R2/S3): файловая система там не переживает деплой.
 */
export const Media: CollectionConfig = {
  slug: "media",
  labels: { singular: "Фотография", plural: "Фотографии" },
  admin: {
    group: "Материалы",
    defaultColumns: ["filename", "category", "stage", "inGallery"],
    description: "Фотографии работ: лента на главной, страница работ, кадры на страницах услуг.",
    pagination: { defaultLimit: 50 },
    components: {
      // плитка с кадрами: фото узнают в лицо, а не по имени файла
      beforeListTable: ["/components/admin/ListGrid#ListGrid"],
    },
    /*
     * Обложки роликов живут при своих роликах (раздел «Видео») и в списке
     * фотографий только мешают: их почти столько же, сколько самих фото.
     */
    baseFilter: () => ({ posterOnly: { not_equals: true } }),
  },
  access: { read: () => true },
  upload: {
    staticDir: path.resolve(dirname, "../../public/uploads"),
    mimeTypes: ["image/*"],
    focalPoint: true,
    // превью в админке — маленькая копия, а не исходник на несколько мегабайт
    adminThumbnail: "thumb",
    imageSizes: [
      { name: "thumb", width: 480, formatOptions: { format: "webp", options: { quality: 72 } } },
      {
        name: "thumbAvif",
        width: 480,
        formatOptions: { format: "avif", options: { quality: 52 } },
      },
      { name: "card", width: 960, formatOptions: { format: "webp", options: { quality: 72 } } },
      { name: "cardAvif", width: 960, formatOptions: { format: "avif", options: { quality: 52 } } },
      { name: "full", width: 1600, formatOptions: { format: "webp", options: { quality: 74 } } },
      {
        name: "fullAvif",
        width: 1600,
        formatOptions: { format: "avif", options: { quality: 54 } },
      },
    ],
  },
  fields: [
    {
      name: "alt",
      type: "text",
      localized: true,
      label: "Описание кадра",
      admin: { description: "Короткая подпись для поиска и для тех, кто не видит картинку" },
    },
    {
      name: "category",
      type: "select",
      required: true,
      defaultValue: "process",
      label: "Что на кадре",
      admin: { description: "По этому полю страницы услуг выбирают себе кадры" },
      options: [
        { label: "Команда", value: "team" },
        { label: "Погрузка и перевозка", value: "process" },
        { label: "Упаковка", value: "packing" },
        { label: "Сборка мебели", value: "assembly" },
        { label: "Результат", value: "result" },
      ],
    },
    {
      name: "stage",
      type: "select",
      label: "Подпись в просмотре",
      admin: { description: "Этап переезда. Пусто — кадр покажется без подписи" },
      options: [
        { label: "Упаковка вещей", value: "packing" },
        { label: "Разборка мебели", value: "dismantling" },
        { label: "Погрузка", value: "loading" },
        { label: "Надёжная фиксация груза", value: "securing" },
        { label: "Разгрузка", value: "unloading" },
        { label: "Сборка на новом месте", value: "assembly" },
      ],
    },
    {
      name: "services",
      type: "relationship",
      relationTo: "services",
      hasMany: true,
      label: "Для каких услуг",
      admin: {
        description:
          "Кадр встанет на страницы этих услуг. Пусто — страница сама возьмёт кадры по категории",
      },
    },
    {
      name: "inGallery",
      type: "checkbox",
      defaultValue: true,
      label: "Показывать в галерее работ",
    },
    { name: "order", type: "number", label: "Порядок" },
    {
      name: "posterOnly",
      type: "checkbox",
      defaultValue: false,
      label: "Только обложка видео",
      admin: {
        description:
          "Кадр нужен только как обложка ролика: в галерею, на страницы услуг и в карточки он не попадёт",
      },
    },
    {
      name: "lqip",
      type: "text",
      admin: { hidden: true },
      label: "Размытая заглушка",
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, req }) => {
        const file = req.file;
        if (!file?.data) return data;
        // подстраховка: sharp умеет только картинки
        if (!file.mimetype?.startsWith("image/")) return data;

        /*
         * Крошечная размытая копия кадра: она занимает его место, пока сам файл
         * летит, и вёрстка не прыгает. Хранится строкой прямо в документе —
         * это полтора килобайта, отдельный запрос за ней не нужен.
         */
        const preview = await sharp(file.data)
          .resize(16, 16, { fit: "inside" })
          .webp({ quality: 40 })
          .toBuffer();

        return { ...data, lqip: `data:image/webp;base64,${preview.toString("base64")}` };
      },
    ],
    afterChange: [revalidateSite],
    afterDelete: [revalidateSite],
  },
};
