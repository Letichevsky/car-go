import type { CollectionConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Города из блока «Где мы работаем». Они же попадают в разметку зоны обслуживания,
 * то есть в то, что видит поиск, — поэтому список должен быть правдой.
 *
 * Названия не локализуются: на сайте они пишутся по-португальски на всех языках,
 * как на дорожных указателях.
 */
export const Cities: CollectionConfig = {
  slug: "cities",
  labels: { singular: "Город", plural: "Города" },
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "order"],
    description: "Плашки городов в блоке «Где мы работаем» и зона обслуживания для поиска.",
    group: "Контент",
  },
  defaultSort: "order",
  fields: [
    { name: "name", type: "text", required: true, label: "Название" },
    {
      name: "order",
      type: "number",
      label: "Порядок",
      admin: { description: "Чем меньше число, тем левее плашка" },
    },
  ],
  hooks: { afterChange: [revalidateSite], afterDelete: [revalidateSite] },
};
