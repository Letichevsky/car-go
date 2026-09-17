import type { CollectionConfig } from "payload";

/**
 * Кто заходит в админку. У заказчика роль «редактор» — он меняет контент;
 * заводить людей и раздавать роли может только администратор.
 */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "Пользователь", plural: "Пользователи" },
  auth: true,
  admin: {
    useAsTitle: "name",
    defaultColumns: ["name", "email", "role"],
    group: "Настройки",
  },
  access: {
    create: ({ req: { user } }) => user?.role === "admin",
    delete: ({ req: { user } }) => user?.role === "admin",
  },
  hooks: {
    beforeChange: [
      async ({ data, operation, req }) => {
        if (operation !== "create") return data;
        // первый человек в системе всегда администратор: иначе некому заводить остальных
        const { totalDocs } = await req.payload.count({ collection: "users" });
        return totalDocs === 0 ? { ...data, role: "admin" } : data;
      },
    ],
  },
  fields: [
    { name: "name", type: "text", required: true, label: "Имя" },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      label: "Роль",
      options: [
        { label: "Редактор — меняет контент", value: "editor" },
        { label: "Администратор — плюс пользователи", value: "admin" },
      ],
      // роль себе не поднять: менять её может только администратор
      access: { update: ({ req: { user } }) => user?.role === "admin" },
    },
  ],
};
