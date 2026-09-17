import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Отзывы. На сайте показываются опубликованные: черновик виден только в админке,
 * и пока ни одного опубликованного нет, секция на главной не выводится вовсе.
 * Отдельной галочки «показывать» нет намеренно — «Опубликовать» и «Снять
 * с публикации» в админке делают ровно это, и двух разных выключателей у отзыва
 * быть не должно.
 *
 * Имя клиента не локализуется — оно одинаковое на всех языках; город и текст
 * локализуются: отзыв можно перевести, а можно оставить на языке оригинала.
 */
export const Reviews: CollectionConfig = {
  slug: "reviews",
  labels: { singular: "Отзыв", plural: "Отзывы" },
  admin: {
    useAsTitle: "author",
    defaultColumns: ["author", "city", "updatedAt"],
    description:
      "Только настоящие отзывы. Пока ни один не опубликован, блок отзывов на главной не появляется.",
    group: "Материалы",
  },
  defaultSort: "order",
  fields: [
    { name: "author", type: "text", required: true, label: "Имя клиента" },
    { name: "city", type: "text", required: true, localized: true, label: "Город" },
    { name: "text", type: "textarea", required: true, localized: true, label: "Текст отзыва" },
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
  // Черновик не виден на сайте: правки копятся, пока заказчик не нажмёт «Опубликовать».
  // История версий — чтобы вернуться к прошлому тексту, если новый не понравился.
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: { afterChange: [revalidateSite], afterDelete: [revalidateSite] },
};
