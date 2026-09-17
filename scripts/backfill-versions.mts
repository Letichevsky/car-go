/**
 * Разовая починка базы, где документы появились раньше, чем включились черновики.
 *
 * Список в админке при включённых черновиках собирается из таблицы версий, а у
 * записей, созданных до этого, версий нет — и админка показывает пустой список,
 * хотя на сайте всё на месте. Скрипт пересохраняет каждую запись как
 * опубликованную: данные не меняются, зато у неё появляется первая версия.
 *
 * На чистой базе не нужен: там наполнение уже пишется с черновиками.
 *
 *   npm run versions:backfill
 */
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

const collections = ["services", "cities", "faq", "reviews"] as const;
const globals = [
  "home",
  "contacts-page",
  "about-page",
  "stats",
  "service-steps",
  "settings",
] as const;

const payload = await getPayload({ config });

for (const collection of collections) {
  const { docs } = await payload.find({ collection, limit: 500, depth: 0, pagination: false });
  const seen = await payload.find({ collection, limit: 0, depth: 0, draft: true });

  if (docs.length === 0 || seen.totalDocs === docs.length) {
    console.log(`${collection}: пропущено, версии на месте (${docs.length})`);
    continue;
  }

  for (const doc of docs) {
    await payload.update({ collection, id: doc.id, data: { _status: "published" } });
  }
  console.log(`${collection}: пересохранено ${docs.length}`);
}

for (const slug of globals) {
  const current = await payload.findGlobal({ slug, depth: 0 });
  const versions = await payload.findGlobalVersions({ slug, limit: 0, depth: 0 });

  if (versions.totalDocs > 0) {
    console.log(`${slug}: пропущено, версии на месте`);
    continue;
  }

  await payload.updateGlobal({ slug, data: { ...current, _status: "published" } });
  console.log(`${slug}: пересохранён`);
}

process.exit(0);
