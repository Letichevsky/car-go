import type { GlobalConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Тексты страницы контактов.
 *
 * Сами контакты — в «Настройках сайта»: телефон и мессенджеры нужны всему сайту,
 * а здесь только то, что написано вокруг них на этой странице. Заголовки блоков
 * тоже тут: «Когда работаем» и «Языки» заказчик может назвать иначе, и для этого
 * ему не нужен разработчик.
 */
export const ContactsPage: GlobalConfig = {
  slug: "contacts-page",
  label: "Страница контактов",
  admin: {
    description: "Заголовки и тексты страницы контактов. Сами контакты — в настройках сайта.",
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
              name: "channelsTitle",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок над списком каналов связи",
            },
            {
              name: "formTitle",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок над формой",
            },
            {
              name: "scheduleTitle",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок «Когда работаем»",
            },
            {
              name: "scheduleText",
              type: "textarea",
              required: true,
              localized: true,
              label: "Текст про график",
            },
            {
              name: "languagesTitle",
              type: "text",
              required: true,
              localized: true,
              label: "Заголовок «Языки»",
            },
            {
              name: "languagesText",
              type: "text",
              required: true,
              localized: true,
              label: "На каких языках говорим",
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
