/**
 * Запустить команду на боевой базе, не трогая .env.local.
 *
 * В разработке Payload сам подгоняет схему базы под код (`push`) — удобно, пока
 * база своя, в докере. Если бы .env.local смотрел на Neon, тот же автопатч
 * правил бы боевые данные заказчика. Поэтому боевые значения лежат отдельно, в
 * `.env.neon.local` (в git не попадает по правилу `.env*.local`), и
 * подставляются только здесь, на время одной команды.
 *
 * Файл разбирает парсер самого Node, а не shell: в строке подключения Neon
 * есть `&`, и `source` принял бы его за конец команды.
 *
 *   npm run neon:migrate
 *   node scripts/with-neon.mjs npx payload migrate:status
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parseEnv } from "node:util";

const file = ".env.neon.local";

let values;
try {
  values = parseEnv(readFileSync(file, "utf8"));
} catch {
  console.error(`нет ${file} — что в нём должно лежать, написано в docs/accounts.md`);
  process.exit(1);
}

const [command, ...args] = process.argv.slice(2);
if (!command) {
  console.error("какую команду запустить: node scripts/with-neon.mjs npx payload migrate");
  process.exit(1);
}

// Значения из окружения сильнее `--env-file` внутри скриптов, поэтому всё, что
// есть в файле, — даже пустое — перекрывает .env.local: пустой ключ R2 здесь
// значит «не задан», а не «возьми локальный».
//
// NODE_ENV=production обязателен: только в нём Payload не подгоняет схему сам.
// Без него любой скрипт с `getPayload` — наполнение, фотографии — при старте
// пропатчил бы боевую базу в обход миграций и оставил метку «разработка»,
// после которой `migrate` начинает пугать потерей данных.
const { status, error } = spawnSync(command, args, {
  stdio: "inherit",
  env: { ...process.env, ...values, NODE_ENV: "production" },
});

if (error) console.error(error.message);
process.exit(status ?? 1);
