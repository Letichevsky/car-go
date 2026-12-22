/**
 * Собирает базу демо-копии (`demo/car-go.db`, SQLite) из локальной базы
 * разработчика (Postgres в Docker). Боевая база заказчика не участвует.
 *
 *   docker compose up -d                       — локальная база должна быть поднята
 *   DEMO_MODE=1 DEMO_SEEDING=1 npx tsx scripts/demo-build-db.mts
 *
 * Схему создаёт сам Payload (push в SQLite по тому же конфигу), а данные
 * переливаются таблица в таблицу: имена таблиц и колонок у обоих адаптеров
 * одинаковые, разница только в типах значений (даты, флаги, JSON).
 *
 * Не переносятся: учётки (вместо них одна демо-учётка), сессии, настройки
 * интерфейса, блокировки записей и история миграций.
 */
import { createClient, type InValue } from "@libsql/client";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import pg from "pg";
import { getPayload } from "payload";
import config from "../src/payload.config.ts";
import { DEMO_DB_SOURCE, DEMO_EMAIL, DEMO_PASSWORD } from "../src/demo.ts";

if (process.env.DEMO_MODE !== "1" || process.env.DEMO_SEEDING !== "1") {
  throw new Error("Запускать с DEMO_MODE=1 DEMO_SEEDING=1");
}

const SOURCE = process.env.DEMO_SOURCE_URI ?? "postgres://cargo:cargo@localhost:5432/cargo";
const SKIP = /^(users|payload_preferences|payload_locked_documents|payload_migrations|payload_kv)/;

mkdirSync("demo", { recursive: true });
for (const f of [DEMO_DB_SOURCE, `${DEMO_DB_SOURCE}-wal`, `${DEMO_DB_SOURCE}-shm`]) {
  if (existsSync(f)) rmSync(f);
}

// 1. Схема: Payload создаёт таблицы в пустом файле
const payload = await getPayload({ config });

// 2. Данные
const lite = createClient({ url: `file:${DEMO_DB_SOURCE}` });
const src = new pg.Client({ connectionString: SOURCE });
await src.connect();

const tables = (
  await lite.execute(
    "select name from sqlite_master where type='table' and name not like 'sqlite_%' and name not like '__drizzle%'",
  )
).rows.map((r) => String(r.name));

const pgTables = new Set(
  (
    await src.query<{ table_name: string }>(
      "select table_name from information_schema.tables where table_schema='public'",
    )
  ).rows.map((r) => r.table_name),
);

const convert = (v: unknown): InValue => {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "boolean") return v ? 1 : 0;
  if (typeof v === "object") return JSON.stringify(v);
  return v as InValue;
};

await lite.execute("PRAGMA foreign_keys = OFF");
let total = 0;
for (const table of tables) {
  if (SKIP.test(table)) continue;
  if (!pgTables.has(table)) {
    console.warn(`нет в Postgres: ${table}`);
    continue;
  }
  const liteCols = (await lite.execute(`PRAGMA table_info("${table}")`)).rows.map((r) =>
    String(r.name),
  );
  const pgCols = new Set(
    (
      await src.query<{ column_name: string }>(
        "select column_name from information_schema.columns where table_schema='public' and table_name=$1",
        [table],
      )
    ).rows.map((r) => r.column_name),
  );
  const cols = liteCols.filter((c) => pgCols.has(c));
  const missing = liteCols.filter((c) => !pgCols.has(c));
  if (missing.length) console.warn(`${table}: нет колонок в Postgres — ${missing.join(", ")}`);

  const { rows } = await src.query(
    `select ${cols.map((c) => `"${c}"`).join(", ")} from "${table}"`,
  );
  await lite.execute(`delete from "${table}"`);
  const sql = `insert into "${table}" (${cols.map((c) => `"${c}"`).join(", ")}) values (${cols.map(() => "?").join(", ")})`;
  for (let i = 0; i < rows.length; i += 200) {
    await lite.batch(
      rows.slice(i, i + 200).map((row) => ({ sql, args: cols.map((c) => convert(row[c])) })),
      "write",
    );
  }
  total += rows.length;
  if (rows.length) console.log(`${table}: ${rows.length}`);
}
await lite.execute("PRAGMA foreign_keys = ON");
await src.end();
console.log(`строк перенесено: ${total}`);

// 3. Единственная учётка — демо
await payload.create({
  collection: "users",
  data: { email: DEMO_EMAIL, password: DEMO_PASSWORD, name: "Демо", role: "admin" },
});
console.log(`учётка ${DEMO_EMAIL} создана`);

// Сжать файл и убрать журнал WAL, чтобы в деплой ушёл один файл
await lite.execute("VACUUM");
lite.close();
process.exit(0);
