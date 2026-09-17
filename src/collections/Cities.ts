import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Города из блока «Где мы работаем». Они же попадают в разметку зоны обслуживания,
 * то есть в то, что видит поиск, — поэтому список должен быть правдой.
 *
 * Названия не локализуются: на сайте они пишутся по-португальски на всех языках,
 * как на дорожных указателях.
 *
 * У города может быть своя страница под локальный поиск («mudanças Leiria»):
 * тогда заполняется вкладка «Страница», и плашка в блоке становится ссылкой.
 * Галочки нет — есть адрес: пустой слаг означает «страницы нет», и один
 * непроставленный флажок не оставит город с текстами, но без адреса.
 */
export const Cities: CollectionConfig = {
  slug: "cities",
  labels: { singular: "Город", plural: "Города" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "slug", "order"],
    description: "Плашки городов в блоке «Где мы работаем» и страницы городов.",
    group: "Страницы сайта",
  },
  defaultSort: "order",
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Плашка",
          fields: [
            { name: "name", type: "text", required: true, label: "Название" },
            {
              name: "order",
              type: "number",
              label: "Порядок",
              admin: { description: "Чем меньше число, тем левее плашка" },
            },
          ],
        },
        {
          label: "Страница",
          description:
            "Отдельная страница города под локальный поиск. Пустой адрес — страницы нет, город остаётся только плашкой.",
          fields: [
            {
              name: "slug",
              type: "text",
              localized: true,
              index: true,
              label: "Адрес страницы",
              admin: {
                description: "Своя часть адреса на каждом языке: mudancas-lisboa, moving-lisbon",
              },
            },
            {
              name: "pageTitle",
              type: "text",
              localized: true,
              label: "Заголовок страницы",
              admin: { description: "Например «Переезды в Лиссабоне»" },
            },
            { name: "lead", type: "textarea", localized: true, label: "Первый абзац" },
            {
              name: "paragraphs",
              type: "array",
              localized: true,
              label: "Текст о работе в городе",
              labels: { singular: "Абзац", plural: "Абзацы" },
              fields: [{ name: "text", type: "textarea", required: true, label: "Абзац" }],
            },
            {
              name: "districts",
              type: "array",
              label: "Районы и окрестности",
              labels: { singular: "Район", plural: "Районы" },
              admin: {
                description: "Не переводятся — пишутся по-португальски на всех языках",
              },
              fields: [{ name: "name", type: "text", required: true, label: "Название" }],
            },
            {
              name: "features",
              type: "array",
              localized: true,
              label: "Особенности переезда здесь",
              labels: { singular: "Особенность", plural: "Особенности" },
              maxRows: 4,
              fields: [
                { name: "title", type: "text", required: true, label: "Заголовок" },
                { name: "text", type: "textarea", required: true, label: "Текст" },
              ],
            },
            {
              name: "metaTitle",
              type: "text",
              localized: true,
              label: "Заголовок в выдаче",
            },
            {
              name: "metaDescription",
              type: "textarea",
              localized: true,
              label: "Описание в выдаче",
            },
          ],
        },
      ],
    },
  ],
  // Черновик не виден на сайте: правки копятся, пока заказчик не нажмёт «Опубликовать».
  // История версий — чтобы вернуться к прошлому тексту, если новый не понравился.
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: { afterChange: [revalidateSite], afterDelete: [revalidateSite] },
};
