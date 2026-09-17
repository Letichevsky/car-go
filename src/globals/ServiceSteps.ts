import type { GlobalConfig } from "payload";
import { revalidateSite } from "../lib/revalidate";

/**
 * Блок «Как это проходит» на страницах услуг. Он один на все восемь страниц,
 * поэтому глобальный: правится в одном месте, меняется везде.
 */
export const ServiceSteps: GlobalConfig = {
  slug: "service-steps",
  label: "Шаги на страницах услуг",
  admin: {
    description: "Блок «Как это проходит» — общий для всех страниц услуг.",
    group: "Контент",
  },
  fields: [
    {
      name: "steps",
      type: "array",
      localized: true,
      minRows: 1,
      maxRows: 6,
      label: "Шаги",
      labels: { singular: "Шаг", plural: "Шаги" },
      fields: [
        { name: "title", type: "text", required: true, label: "Заголовок" },
        { name: "text", type: "textarea", required: true, label: "Текст" },
      ],
    },
  ],
  hooks: { afterChange: [revalidateSite] },
};
