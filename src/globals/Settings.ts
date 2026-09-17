import type { GlobalConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Контакты, реквизиты и строка под логотипом в подвале.
 *
 * Телефон и мессенджеры заказчик пишет так, как их должен видеть человек —
 * с пробелами и знаком «+». Ссылки (`tel:`, `wa.me`, `t.me`) сайт собирает сам:
 * знать, как они устроены, заказчику незачем, а опечатка в ссылке невозможна.
 *
 * Реквизиты пустые до тех пор, пока их не прислали: пустое поле на сайт
 * не выходит, поэтому в подвале не появится ни «NIF», ни пустой строки.
 */
export const Settings: GlobalConfig = {
  slug: "settings",
  label: "Настройки сайта",
  admin: {
    description: "Телефон, мессенджеры, реквизиты компании и строка под логотипом в подвале.",
    group: "Настройки",
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Связь",
          description: "Эти контакты стоят в шапке, в подвале, на странице контактов и в кнопках.",
          fields: [
            {
              name: "phone",
              type: "text",
              required: true,
              label: "Телефон",
              admin: { description: "Как показывать на сайте: +351 969 255 579" },
            },
            {
              name: "whatsapp",
              type: "text",
              label: "Номер WhatsApp",
              admin: { description: "Заполнять, только если он отличается от телефона" },
            },
            {
              name: "telegram",
              type: "text",
              label: "Telegram",
              admin: { description: "Имя со значком @ или ссылка целиком. Пусто — не показываем" },
            },
          ],
        },
        {
          label: "Компания",
          description: "Название стоит в подвале и в разметке для поиска, остальное — реквизиты.",
          fields: [
            {
              name: "name",
              type: "text",
              required: true,
              label: "Название",
              admin: { description: "Рядом с годом в подвале и в разметке для поисковиков" },
            },
            {
              name: "legalName",
              type: "text",
              label: "Юридическое лицо",
              admin: { description: "Пусто — в подвале не показываем" },
            },
            {
              name: "taxId",
              type: "text",
              label: "NIF",
              admin: { description: "Налоговый номер. Пусто — не показываем" },
            },
            {
              name: "address",
              type: "textarea",
              label: "Адрес",
              admin: { description: "Пусто — не показываем" },
            },
          ],
        },
        {
          label: "Подвал",
          fields: [
            {
              name: "tagline",
              type: "textarea",
              required: true,
              localized: true,
              label: "Строка под логотипом",
              admin: { description: "Одно предложение о том, чем занимается компания" },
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
