import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Частые вопросы с главной. Они же уходят в разметку `FAQPage`, поэтому поиск
 * показывает их прямо в выдаче — значит, вопрос и ответ должны быть человеческими,
 * а не «см. выше».
 */
export const Faq: CollectionConfig = {
  slug: "faq",
  labels: { singular: "Вопрос", plural: "Частые вопросы" },
  admin: {
    useAsTitle: "question",
    defaultColumns: ["question", "order", "updatedAt"],
    description: "Блок «Частые вопросы» на главной. Порядок задаётся числом.",
    group: "Материалы",
  },
  defaultSort: "order",
  fields: [
    { name: "question", type: "text", required: true, localized: true, label: "Вопрос" },
    { name: "answer", type: "textarea", required: true, localized: true, label: "Ответ" },
    {
      name: "order",
      type: "number",
      label: "Порядок",
      admin: { description: "Чем меньше число, тем выше вопрос в списке" },
    },
  ],
  // Черновик не виден на сайте: правки копятся, пока заказчик не нажмёт «Опубликовать».
  // История версий — чтобы вернуться к прошлому тексту, если новый не понравился.
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: { afterChange: [revalidateSite], afterDelete: [revalidateSite] },
};
