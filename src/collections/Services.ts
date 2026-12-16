import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Направления работы. Каждое — карточка на главной, пункт в меню шапки и на
 * телефоне, ссылка в подвале и отдельная страница.
 *
 * Адрес страницы локализован: на основном рынке он должен читаться
 * по-португальски (`/pt/mudancas`), у остальных языков один английский адрес —
 * кириллица в ссылке плохо переживает пересылку в мессенджерах.
 *
 * Значения поля «значок» должны совпадать с картой в
 * `src/components/ui/serviceIcons.ts`: там имя превращается в саму картинку.
 */
export const Services: CollectionConfig = {
  slug: "services",
  labels: { singular: "Услуга", plural: "Услуги" },
  admin: {
    useAsTitle: "title",
    defaultColumns: ["title", "slug", "order"],
    description: "Карточки на главной, пункты меню и отдельная страница у каждой услуги.",
    group: "Страницы сайта",
  },
  defaultSort: "order",
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Карточка",
          fields: [
            { name: "title", type: "text", required: true, localized: true, label: "Название" },
            {
              name: "slug",
              type: "text",
              required: true,
              localized: true,
              index: true,
              label: "Адрес страницы",
              admin: {
                description:
                  "Часть адреса после языка: /pt/mudancas. Латиницей, через дефис. У каждого языка свой — переключите язык вверху и задайте его.",
              },
            },
            {
              name: "order",
              type: "number",
              label: "Порядок",
              admin: { description: "Чем меньше число, тем выше услуга в списках" },
            },
            {
              name: "icon",
              type: "select",
              required: true,
              defaultValue: "home",
              label: "Значок",
              options: [
                { label: "Дом", value: "home" },
                { label: "Ключ", value: "key" },
                { label: "Офис", value: "office" },
                { label: "Коробка", value: "box" },
                { label: "Инструменты", value: "tools" },
                { label: "Фургон", value: "truck" },
                { label: "Тележка из магазина", value: "cart" },
                { label: "Грузчики", value: "movers" },
              ],
            },
            {
              name: "cardText",
              type: "textarea",
              required: true,
              localized: true,
              label: "Текст на карточке",
            },
          ],
        },
        {
          label: "Страница",
          fields: [
            {
              name: "pageTitle",
              type: "text",
              localized: true,
              label: "Заголовок страницы",
              admin: {
                description:
                  "Если пусто — берётся название из карточки. Здесь можно написать длиннее и с ключевыми словами: этот заголовок видит поиск",
              },
            },
            {
              name: "lead",
              type: "textarea",
              required: true,
              localized: true,
              label: "Вступление под заголовком",
            },
            {
              name: "includes",
              type: "array",
              localized: true,
              label: "Что входит в услугу",
              labels: { singular: "Пункт", plural: "Пункты" },
              fields: [{ name: "line", type: "text", required: true, label: "Пункт" }],
            },
            {
              name: "faq",
              type: "array",
              localized: true,
              label: "Частые вопросы об услуге",
              labels: { singular: "Вопрос", plural: "Вопросы" },
              fields: [
                { name: "question", type: "text", required: true, label: "Вопрос" },
                { name: "answer", type: "textarea", required: true, label: "Ответ" },
              ],
            },
            {
              name: "cover",
              type: "upload",
              relationTo: "media",
              label: "Главное фото",
              filterOptions: { posterOnly: { not_equals: true } },
              admin: {
                description:
                  "Кадр первого экрана страницы услуги — рядом с заголовком и заявкой. Лучше горизонтальный: красивая квартира или дом, где идёт переезд. Пусто — возьмётся первый кадр, привязанный к услуге",
              },
            },
            {
              name: "photos",
              type: "select",
              required: true,
              defaultValue: "process",
              label: "Какие кадры показывать",
              options: [
                { label: "Команда", value: "team" },
                { label: "Погрузка и перевозка", value: "process" },
                { label: "Упаковка", value: "packing" },
                { label: "Сборка мебели", value: "assembly" },
                { label: "Результат", value: "result" },
              ],
              admin: {
                description:
                  "Пока кадры берутся из общей галереи по категориям; когда медиатека наполнится, здесь будут сами фотографии",
              },
            },
          ],
        },
        {
          label: "Поиск в Google",
          fields: [
            {
              name: "metaTitle",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок в выдаче",
            },
            {
              name: "metaDescription",
              type: "textarea",
              required: true,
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
