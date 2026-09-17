import type { GlobalConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Полоса с крупными цифрами под первым экраном.
 *
 * Это глобальный блок, а не коллекция: полоса на сайте одна, и у неё фиксированное
 * место. Числа считаются на глазах у посетителя — «считать от» задаёт, откуда
 * бежит счётчик: у «0 € доплат» он идёт вниз от большого числа, иначе ноль
 * читался бы как пустое место.
 */
export const Stats: GlobalConfig = {
  slug: "stats",
  label: "Полоса цифр",
  admin: {
    description: "Четыре цифры под первым экраном. Цифры видны всем — они должны быть правдой.",
    group: "Страницы сайта",
  },
  fields: [
    {
      name: "items",
      type: "array",
      label: "Цифры",
      minRows: 1,
      maxRows: 6,
      labels: { singular: "Цифра", plural: "Цифры" },
      fields: [
        { name: "value", type: "number", required: true, label: "Число" },
        {
          name: "suffix",
          type: "text",
          label: "Приписка после числа",
          admin: { description: "Например «+» или « €»" },
        },
        { name: "label", type: "text", required: true, localized: true, label: "Подпись" },
        {
          name: "countFrom",
          type: "number",
          label: "Считать от",
          admin: { description: "Пусто — счётчик бежит от нуля" },
        },
        { name: "accent", type: "checkbox", label: "Выделить красным" },
      ],
    },
  ],
  // Черновик не виден на сайте: правки копятся, пока заказчик не нажмёт «Опубликовать»
  versions: { drafts: true, max: 20 },
  hooks: { afterChange: [revalidateSite] },
};
