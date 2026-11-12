/**
 * Перенос разобранных по папкам кадров в медиатеку админки.
 *
 * Кадры раскладываются руками в `assets/sorted/<папка>`: имя папки верхнего
 * уровня задаёт категорию, папка внутри `услуги/` — ещё и привязку к конкретной
 * услуге, чтобы кадр встал на её страницу. См. `assets/sorted/README.md`.
 *
 * Три вещи, которые скрипт берёт на себя, потому что иначе на них наступают:
 *
 * 1. Раскладывают обычно то, что видно в готовой галерее, а это уменьшенные
 *    копии по 240–480 px. Для медиатеки они негодны: из них потом «растянутся»
 *    варианты до 1600 px. Поэтому по имени файла ищется оригинал в `assets/raw`
 *    и грузится он, а разложенный кадр работает как закладка.
 * 2. Один и тот же кадр честно попадает в несколько папок — он и про команду,
 *    и про сборку мебели. Файл заливается один раз, а услуги к нему
 *    дописываются все.
 * 3. Папку с опечаткой или своим названием скрипт не угадывает, а называет
 *    вслух — молча пропущенная папка хуже ошибки.
 *
 *   npm run import:sorted
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

const root = "assets/sorted";
const rawDir = "assets/raw";

/*
 * Папки услуг: кадр оттуда привязывается к услуге и встаёт на её страницу.
 * Услуга ищется по португальскому адресу — он не меняется при правке названий.
 */
const serviceFolders: Record<string, string> = {
  "1-квартирные-и-домашние-переезды": "mudancas",
  "2-переезд-под-ключ": "mudancas-chave-na-mao",
  "3-упаковка-и-подготовка": "embalagem",
  "4-монтаж-демонтаж-мебели": "desmontagem-montagem",
  "5-погрузка-и-разгрузка": "cargas-e-descargas",
  "6-перевозка-оборудования": "transporte-equipamentos",
  "7-офисы-и-коммерческие-объекты": "mudancas-escritorios",
  "8-покупки-и-доставка": "entregas-e-compras",
};

/*
 * Папки без услуги: они нужны сайту сами по себе — «команда» идёт в блок
 * «кто приедет» и на страницу о компании, остальные копятся на будущее.
 */
const looseFolders = new Set(["команда", "перевозка", "Спец предметы"]);

/*
 * Категория кадра — «что на нём видно». Один кадр лежит в нескольких папках,
 * поэтому категорию выбираем не по первой попавшейся, а по смыслу: люди в кадре
 * важнее фона, упаковка важнее общего «перевозим».
 */
const categoryByFolder: { folder: string; category: string }[] = [
  { folder: "команда", category: "team" },
  { folder: "3-упаковка-и-подготовка", category: "packing" },
  { folder: "4-монтаж-демонтаж-мебели", category: "assembly" },
  { folder: "5-погрузка-и-разгрузка", category: "process" },
];

const ignoredFolders = new Set(["видео", "не-подошло"]);

/**
 * Имя файла → общий ключ кадра, по которому он узнаётся в любом размере:
 * `IMG_2284.JPG`, `IMG_2284-240.avif` и `IMG_2284-480x640.webp` → `img-2284`.
 * Обрезаем только наши же ширины (их задаёт `scripts/optimize-media.mjs`),
 * чтобы не съесть год или номер в имени файла.
 */
function keyOf(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .replace(/-(240|480|960|1280|1600)(x\d{2,4})?$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Картинки в папке, по алфавиту. Нет папки — значит, её просто не создали */
function images(dir: string): string[] {
  try {
    return readdirSync(dir)
      .filter((name) => /\.(jpe?g|png|webp|avif)$/i.test(name))
      .filter((name) => statSync(path.join(dir, name)).isFile())
      .sort();
  } catch {
    return [];
  }
}

// ——— что разложено ———

type Planned = { key: string; file: string; folders: Set<string>; services: string[] };

const plan = new Map<string, Planned>();

function add(dir: string, name: string, service?: string) {
  const file = path.join(root, dir, name);
  const key = keyOf(name);
  const found = plan.get(key);

  if (!found) {
    plan.set(key, { key, file, folders: new Set([dir]), services: service ? [service] : [] });
    return;
  }

  // кадр уже встречался в другой папке: файл один, папки и услуги складываем
  found.folders.add(dir);
  if (service && !found.services.includes(service)) found.services.push(service);
}

for (const [dir, service] of Object.entries(serviceFolders)) {
  const names = images(path.join(root, dir));
  for (const name of names) add(dir, name, service);
  console.log(`${dir}: ${names.length}`);
}

for (const dir of looseFolders) {
  const names = images(path.join(root, dir));
  for (const name of names) add(dir, name);
  console.log(`${dir}: ${names.length}`);
}

/** Категория берётся из прежней разметки, а для новых кадров — по папкам */
const known: Record<string, string> = Object.fromEntries(
  (
    JSON.parse(readFileSync("content/seed/photos.json", "utf8")) as {
      slug: string;
      category: string;
    }[]
  ).map((item) => [item.slug, item.category]),
);

function categoryOf(item: Planned): string {
  const fromSeed = known[item.key];
  if (fromSeed) return fromSeed;

  const hit = categoryByFolder.find((row) => item.folders.has(row.folder));
  return hit ? hit.category : "process";
}

// ——— папки, которых нет в раскладке ———

const expected = new Set([...Object.keys(serviceFolders), ...looseFolders, ...ignoredFolders]);
const strangers = readdirSync(root, { withFileTypes: true })
  .filter((item) => item.isDirectory() && !expected.has(item.name))
  .map((item) => item.name);

if (strangers.length > 0) {
  console.log("\nэти папки я не знаю и не переношу:");
  for (const name of strangers)
    console.log(`  «${name}» — ${images(path.join(root, name)).length} кадров`);
  console.log("  папку услуги нужно класть внутрь «услуги/», остальные — переименовать");
}

if (plan.size === 0) {
  console.log("\nв известных папках пусто — переносить нечего");
  process.exit(0);
}

// ——— оригиналы вместо уменьшенных копий ———

const originals = new Map<string, string>();

if (existsSync(rawDir)) {
  for (const name of readdirSync(rawDir)) {
    if (!/\.(jpe?g|png)$/i.test(name)) continue;
    originals.set(keyOf(name), path.join(rawDir, name));
  }
}

let fromOriginals = 0;

for (const item of plan.values()) {
  const original = originals.get(item.key);
  if (original) {
    item.file = original;
    fromOriginals += 1;
  }
}

console.log(
  `\nкадров к переносу ${plan.size}, из них с оригиналов ${fromOriginals}` +
    (fromOriginals < plan.size ? `, без оригинала ${plan.size - fromOriginals}` : ""),
);

// ——— заливка ———

const payload = await getPayload({ config });

const last = await payload.find({ collection: "media", sort: "-order", limit: 1, depth: 0 });
let order = (last.docs[0]?.order ?? 0) + 1;

const services = await payload.find({ collection: "services", locale: "pt", limit: 100, depth: 0 });
const serviceIds = new Map(services.docs.map((doc) => [doc.slug, doc.id]));

let added = 0;
let linked = 0;
let skipped = 0;

for (const item of plan.values()) {
  const ids = item.services
    .map((slug) => {
      const id = serviceIds.get(slug);
      if (id === undefined) console.log(`услуга «${slug}» в базе не найдена`);
      return id;
    })
    .filter((id): id is number => id !== undefined);

  const existing = await payload.find({
    collection: "media",
    where: { filename: { equals: path.basename(item.file) } },
    limit: 1,
    depth: 0,
  });

  const found = existing.docs[0];

  if (found) {
    // кадр уже в медиатеке: дописываем услуги, если их стало больше
    const current = (found.services ?? []).map((value) =>
      typeof value === "object" ? value.id : value,
    );
    const merged = [...new Set([...current, ...ids])];

    if (merged.length > current.length) {
      await payload.update({ collection: "media", id: found.id, data: { services: merged } });
      linked += 1;
    } else {
      skipped += 1;
    }

    continue;
  }

  await payload.create({
    collection: "media",
    filePath: item.file,
    data: {
      category: categoryOf(item) as "team" | "process" | "packing" | "assembly" | "result",
      services: ids,
      inGallery: true,
      order,
    },
  });

  order += 1;
  added += 1;
}

console.log(`\nдобавлено ${added}, дописано услуг у ${linked}, без изменений ${skipped}`);
console.log("подписи-этапы и порядок — в админке, раздел «Фотографии»");
process.exit(0);
