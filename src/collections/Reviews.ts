import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Отзывы. На сайте показываются только те, у которых стоит галочка «показывать»;
 * пока ни одного такого нет, секция на главной не выводится вовсе.
 *
 * Имя клиента не локализуется — оно одинаковое на всех языках; город и текст
 * локализуются: отзыв можно перевести, а можно оставить на языке оригинала.
 */
export const Reviews: CollectionConfig = {
  slug: "reviews",
  labels: { singular: "Отзыв", plural: "Отзывы" },
  admin: {
    useAsTitle: "author",
    defaultColumns: ["author", "city", "published", "updatedAt"],
    description:
      "Только настоящие отзывы. Пока ни один не отмечен «показывать на сайте», блок отзывов на главной не появляется.",
    group: "Контент",
  },
  defaultSort: "order",
  fields: [
    { name: "author", type: "text", required: true, label: "Имя клиента" },
    { name: "city", type: "text", required: true, localized: true, label: "Город" },
    { name: "text", type: "textarea", required: true, localized: true, label: "Текст отзыва" },
    {
      name: "published",
      type: "checkbox",
      defaultValue: false,
      label: "Показывать на сайте",
    },
    {
      name: "order",
      type: "number",
      label: "Порядок",
      admin: { description: "Чем меньше число, тем выше отзыв в списке" },
    },
    {
      name: "source",
      type: "text",
      label: "Ссылка на отзыв",
      admin: { description: "Google, соцсети — если отзыв можно проверить" },
    },
  ],
  hooks: { afterChange: [revalidateSite], afterDelete: [revalidateSite] },
};
