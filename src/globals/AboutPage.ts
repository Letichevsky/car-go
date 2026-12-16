import type { GlobalConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Страница «О компании».
 *
 * Сюда человек приходит с одним вопросом: кто вы такие и можно ли пускать вас
 * в свою квартиру. Поэтому здесь не история ради истории, а то, что на этот
 * вопрос отвечает: сколько лет команда работает, где живут бригады, что везут
 * с собой и на каких языках говорят.
 *
 * Текст ведётся в админке целиком: настоящую историю компании знает только
 * заказчик, и переписать её он должен без разработчика.
 */
export const AboutPage: GlobalConfig = {
  slug: "about-page",
  label: "Страница о компании",
  admin: {
    description: "Текст страницы «О компании»: история, факты о команде, подпись к фотографиям.",
    group: "Страницы сайта",
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Страница",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок страницы",
            },
            {
              name: "lead",
              type: "textarea",
              required: true,
              localized: true,
              label: "Первый абзац",
            },
            {
              name: "paragraphs",
              type: "array",
              localized: true,
              label: "История",
              labels: { singular: "Абзац", plural: "Абзацы" },
              fields: [{ name: "text", type: "textarea", required: true, label: "Абзац" }],
            },
            {
              name: "facts",
              type: "array",
              localized: true,
              label: "Факты о команде",
              labels: { singular: "Факт", plural: "Факты" },
              maxRows: 4,
              fields: [
                { name: "title", type: "text", required: true, label: "Заголовок" },
                { name: "text", type: "textarea", required: true, label: "Текст" },
              ],
            },
            {
              name: "teamTitle",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок над фотографиями",
            },
            {
              name: "teamText",
              type: "textarea",
              required: true,
              localized: true,
              label: "Подпись к фотографиям",
            },
          ],
        },
        {
          name: "meta",
          label: "Поиск в Google",
          fields: [
            {
              name: "title",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок в выдаче",
            },
            {
              name: "description",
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
  // Черновик не виден на сайте: правки копятся, пока заказчик не нажмёт «Опубликовать»
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateSite] },
};
