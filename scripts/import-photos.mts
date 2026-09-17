/**
 * Перенос фотографий в медиатеку админки.
 *
 * Список кадров с категориями и подписями лежит в `content/seed/photos.json`,
 * сами файлы — либо оригиналы из `assets/raw` (если эта машина их видит: из них
 * кадры выходят чище), либо готовые варианты из `public/photos`, которые есть
 * в репозитории на любой машине.
 *
 *   npm run import:photos              зальёт, если медиатека пуста
 *   npm run import:photos -- --force   сотрёт медиатеку и зальёт заново
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

type SeedPhoto = {
  file: string;
  slug: string;
  category: "team" | "process" | "packing" | "assembly" | "result";
  stage: "packing" | "dismantling" | "loading" | "securing" | "unloading" | "assembly" | null;
  order: number;
};

const seed = JSON.parse(readFileSync("content/seed/photos.json", "utf8")) as SeedPhoto[];
const force = process.argv.includes("--force");
const payload = await getPayload({ config });

const existing = (await payload.count({ collection: "media" })).totalDocs;

if (existing > 0 && !force) {
  console.log(`медиатека: пропущено, в ней уже ${existing} файлов`);
  process.exit(0);
}

if (force && existing > 0) {
  await payload.delete({ collection: "media", where: {} });
  console.log(`медиатека: удалено ${existing} старых файлов`);
}

/** Оригиналы с телефонов: IMG_2234.JPG → img-2234, «IMG_2440 2.JPG» → img-2440-2 */
const originals = new Map<string, string>();
const rawDir = "assets/raw";

if (existsSync(rawDir)) {
  for (const name of readdirSync(rawDir)) {
    if (!/\.(jpe?g|png)$/i.test(name)) continue;
    const slug = name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-");
    originals.set(slug, path.join(rawDir, name));
  }
}

let done = 0;
let fromOriginals = 0;

for (const item of seed) {
  const original = originals.get(item.slug);
  if (original) fromOriginals += 1;

  await payload.create({
    collection: "media",
    filePath: original ?? item.file,
    data: {
      category: item.category,
      stage: item.stage,
      inGallery: true,
      order: item.order,
    },
  });

  done += 1;
  if (done % 20 === 0) console.log(`залито ${done} из ${seed.length}`);
}

console.log(`медиатека: залито ${done} кадров, из них ${fromOriginals} с оригиналов`);
process.exit(0);
