import fs from "fs";
import os from "os";
import path from "path";
import { APIError, type CollectionConfig, type GlobalConfig } from "payload";

/**
 * Демо-копия сайта для портфолио разработчика (ветка `demo`, отдельный деплой).
 *
 * Боевая база заказчика здесь не используется вовсе: контент лежит в файле
 * SQLite внутри деплоя (`demo/car-go.db`), собранном из локальной базы
 * разработчика скриптом `scripts/demo-build-db.mts`. Учётка одна — демо.
 *
 * Админка открывается без входа, поля можно трогать, но сохранение отвечает
 * отказом: посетитель портфолио не может ничего испортить даже в своей копии.
 */
export const DEMO_MODE = process.env.DEMO_MODE === "1";

/** Во время сборки файла базы запись разрешена — иначе нечем её наполнить. */
const DEMO_SEEDING = process.env.DEMO_SEEDING === "1";

export const DEMO_EMAIL = "demo@car-go.demo";
export const DEMO_PASSWORD = "demo-car-go";
export const DEMO_REFUSAL = "Это демо-версия: изменения не сохраняются.";

/** Файл базы в репозитории ветки `demo`. */
export const DEMO_DB_SOURCE = path.resolve(process.cwd(), "demo/car-go.db");

/**
 * Адрес базы для адаптера. На Vercel файловая система только для чтения,
 * а Payload пишет при входе (сессии) и при открытии записи (блокировка от
 * двух редакторов сразу), поэтому база копируется во временную папку —
 * своя копия у каждого экземпляра функции, живёт до его остановки.
 * Локально так же: исходный файл в репозитории остаётся чистым.
 */
export function demoDbUrl(): string {
  if (DEMO_SEEDING) return `file:${DEMO_DB_SOURCE}`;
  const target = path.join(os.tmpdir(), "car-go-demo.db");
  if (!fs.existsSync(target)) fs.copyFileSync(DEMO_DB_SOURCE, target);
  return `file:${target}`;
}

const refuse = () => {
  throw new APIError(DEMO_REFUSAL, 403, null, true);
};

/**
 * Вход без формы и без кук: каждый запрос считается запросом демо-учётки.
 * Куки здесь не годятся — демо открывают в рамке на чужом сайте (портфолио),
 * а браузеры не отдают куки сайту в такой рамке.
 */
const demoStrategy = {
  name: "demo",
  authenticate: async ({ payload }: { payload: import("payload").Payload }) => {
    const { docs } = await payload.find({
      collection: "users",
      where: { email: { equals: DEMO_EMAIL } },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    });
    const user = docs[0];
    return { user: user ? { ...user, collection: "users" as const, _strategy: "demo" } : null };
  },
};

/** Запрет записи в разделе админки (вход и чтение работают как обычно). */
export function demoCollection(collection: CollectionConfig): CollectionConfig {
  if (!DEMO_MODE || DEMO_SEEDING) return collection;
  const auth =
    collection.auth === true
      ? { strategies: [demoStrategy] }
      : collection.auth
        ? { ...collection.auth, strategies: [...(collection.auth.strategies ?? []), demoStrategy] }
        : undefined;
  return {
    ...collection,
    ...(auth ? { auth } : {}),
    hooks: {
      ...collection.hooks,
      beforeOperation: [
        ({ operation, args }) => {
          if (["create", "update", "delete", "forgotPassword", "resetPassword"].includes(operation))
            refuse();
          return args;
        },
        ...(collection.hooks?.beforeOperation ?? []),
      ],
    },
  };
}

export function demoGlobal(global: GlobalConfig): GlobalConfig {
  if (!DEMO_MODE || DEMO_SEEDING) return global;
  return {
    ...global,
    hooks: {
      ...global.hooks,
      beforeChange: [refuse, ...(global.hooks?.beforeChange ?? [])],
    },
  };
}
