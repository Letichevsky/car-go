import type { Field, GlobalConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Тексты главной страницы — одним блоком с вкладками по секциям.
 *
 * Глобальный блок, а не коллекция: главная одна, и у каждой секции своё место
 * в вёрстке. Вкладки повторяют порядок секций на странице, чтобы заказчик искал
 * текст там же, где видит его на сайте.
 *
 * Списки (пункты, шаги, абзацы) локализованы целиком: у каждого языка свой набор
 * строк, и перевод не ломается, если в одном языке пунктов больше.
 */
const text = (name: string, label: string, required = true): Field => ({
  name,
  type: "text",
  required,
  localized: true,
  label,
});

const paragraph = (name: string, label: string, required = true): Field => ({
  name,
  type: "textarea",
  required,
  localized: true,
  label,
});

/** Массив простых строк: пункты списка, абзацы */
const lines = (name: string, label: string, itemLabel: string): Field => ({
  name,
  type: "array",
  localized: true,
  label,
  labels: { singular: itemLabel, plural: label },
  fields: [{ name: "text", type: "textarea", required: true, label: itemLabel }],
});

/**
 * Карточка-переход рядом с текстом «Кто приедет»: обложка и две строки подписи.
 * Обложка не обязательна — без неё сайт берёт кадр сам (`fallback` — какой).
 */
const card = (name: string, label: string, fallback: string): Field => ({
  name,
  type: "group",
  label,
  fields: [
    {
      name: "cover",
      type: "upload",
      relationTo: "media",
      label: "Обложка",
      admin: { description: `Пусто — ${fallback}` },
    },
    text("title", "Заголовок"),
    text("text", "Строка под заголовком"),
  ],
});

/** Массив «заголовок + текст»: факты, шаги, причины */
const pairs = (name: string, label: string, itemLabel: string): Field => ({
  name,
  type: "array",
  localized: true,
  label,
  labels: { singular: itemLabel, plural: label },
  fields: [
    { name: "title", type: "text", required: true, label: "Заголовок" },
    { name: "text", type: "textarea", required: true, label: "Текст" },
  ],
});

export const Home: GlobalConfig = {
  slug: "home",
  label: "Главная страница",
  admin: {
    description: "Тексты всех секций главной. Вкладки идут в том же порядке, что и секции.",
    group: "Страницы сайта",
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "hero",
          label: "Первый экран",
          fields: [
            text("eyebrow", "Строка над заголовком"),
            text("title", "Заголовок"),
            paragraph("subtitle", "Подзаголовок"),
          ],
        },
        {
          name: "price",
          label: "Карточка цены",
          fields: [
            text("title", "Заголовок карточки"),
            paragraph("text", "Абзац под заголовком"),
            lines("includes", "Что входит", "Пункт"),
            {
              name: "rows",
              type: "array",
              localized: true,
              label: "Строки со значениями",
              labels: { singular: "Строка", plural: "Строки" },
              admin: { description: "Условие слева, значение справа" },
              fields: [
                { name: "label", type: "text", required: true, localized: true, label: "Условие" },
                { name: "value", type: "text", required: true, localized: true, label: "Значение" },
                { name: "accent", type: "checkbox", label: "Выделить красным" },
              ],
            },
            paragraph("note", "Приписка внизу карточки"),
          ],
        },
        {
          name: "services",
          label: "Услуги",
          fields: [
            text("heading", "Заголовок секции"),
            paragraph("tagline", "Строка под заголовком"),
            paragraph("subtitle", "Второй абзац"),
          ],
        },
        {
          name: "works",
          label: "Работы",
          fields: [text("title", "Заголовок секции"), paragraph("subtitle", "Подзаголовок")],
        },
        {
          name: "about",
          label: "Кто приедет",
          fields: [
            text("title", "Заголовок секции"),
            text("subtitle", "Строка под заголовком"),
            paragraph("text", "Абзац"),
            pairs("facts", "Факты о команде", "Факт"),
            card(
              "photosCard",
              "Карточка «Фотографии»",
              "первое фото команды по порядку в медиатеке",
            ),
            card(
              "videoCard",
              "Карточка «Видео»",
              "обложка ролика с галочкой «На главной» (или первого ролика галереи)",
            ),
          ],
        },
        {
          name: "how",
          label: "Как проходит",
          fields: [
            text("title", "Заголовок секции"),
            paragraph("subtitle", "Подзаголовок"),
            pairs("steps", "Шаги", "Шаг"),
          ],
        },
        {
          name: "why",
          label: "Почему нам доверяют",
          fields: [
            text("title", "Заголовок секции"),
            paragraph("subtitle", "Подзаголовок"),
            pairs("items", "Причины", "Причина"),
          ],
        },
        {
          name: "reviews",
          label: "Отзывы",
          description:
            "Сами отзывы ведутся в разделе «Отзывы» слева — здесь только заголовок блока.",
          fields: [text("title", "Заголовок секции"), paragraph("subtitle", "Подзаголовок")],
        },
        {
          name: "promise",
          label: "Ответственность",
          fields: [
            text("title", "Заголовок блока"),
            lines("paragraphs", "Абзацы", "Абзац"),
            lines("points", "Галочки", "Пункт"),
            text("hint", "Подпись под кнопкой"),
          ],
        },
        {
          name: "cta",
          label: "Красная плашка",
          fields: [
            text("title", "Заголовок"),
            lines("paragraphs", "Абзацы", "Абзац"),
            text("hint", "Подпись под формой"),
          ],
        },
        {
          name: "areas",
          label: "География",
          description: "Список городов ведётся в разделе «Города» слева.",
          fields: [
            text("heading", "Заголовок на главной"),
            lines("lead", "Абзацы", "Абзац"),
            text("all", "Плашка «вся страна»"),
            paragraph("note", "Приписка под городами"),
            text("otherCityTitle", "Заголовок «переезжаете в другой город»"),
            paragraph("otherCityText", "Текст под ним"),
            text("title", "Заголовок на странице контактов"),
          ],
        },
        {
          // последней: заказчик ищет тексты по порядку секций, а выдачу правит редко
          name: "meta",
          label: "Поиск в Google",
          description: "Так главная выглядит в результатах поиска Google.",
          fields: [
            text("title", "Заголовок в выдаче"),
            paragraph("description", "Описание в выдаче"),
          ],
        },
      ],
    },
  ],
  // Черновик не виден на сайте: правки копятся, пока заказчик не нажмёт «Опубликовать»
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateSite] },
};
