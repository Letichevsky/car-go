/**
 * Перенос разобранных по папкам роликов в раздел «Видео» админки.
 *
 * Правила те же, что у фотографий (`assets/sorted/README.md`): ролик кладётся во
 * все папки, куда подходит, папка услуги привязывает его к услуге, «видео»,
 * «команда» и «перевозка» — просто на страницу работ, «не-подошло» — никуда.
 *
 * На хостинге пережать видео нечем, поэтому готовим здесь, ffmpeg-ом:
 *
 * - H.264 и `faststart`: играет в любом браузере и стартует до конца загрузки;
 * - длинная сторона до 1280 px — на сайте ролик не шире колонки;
 * - не длиннее минуты — дальше на сайте не досматривают, а вес растёт;
 * - **без звука**: в кадре чужие квартиры и разговоры, а сайту звук не нужен;
 * - обложка — самый характерный кадр из середины ролика (фильтр `thumbnail`); она
 *   уходит в медиатеку с пометкой «только обложка» и в галерею не попадает.
 *
 * Готовые файлы кэшируются в `assets/optimized/video`: повторный запуск ничего
 * не пережимает. Ролик, который уже в админке, не дублируется — дописываются
 * только новые услуги.
 *
 *   npm run import:videos        локальная база
 *   npm run neon:videos          боевая
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

const root = "assets/sorted";
const rawDir = "assets/raw";
const cacheDir = "assets/optimized/video";
const MAX_SECONDS = 60;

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

const looseFolders = ["видео", "команда", "перевозка", "Спец предметы"];

/** Категория обложки — что на ней видно; так же, как у фотографий */
const categoryByFolder: { folder: string; category: Category }[] = [
  { folder: "команда", category: "team" },
  { folder: "3-упаковка-и-подготовка", category: "packing" },
  { folder: "4-монтаж-демонтаж-мебели", category: "assembly" },
];

type Category = "team" | "process" | "packing" | "assembly" | "result";

/** `IMG_2236.MP4` и `IMG_2236.mov` → `img-2236` */
function keyOf(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function videos(dir: string): string[] {
  try {
    return readdirSync(dir)
      .filter((name) => /\.(mp4|mov|webm)$/i.test(name))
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
  const key = keyOf(name);
  const found = plan.get(key);
  if (!found) {
    plan.set(key, {
      key,
      file: path.join(root, dir, name),
      folders: new Set([dir]),
      services: service ? [service] : [],
    });
    return;
  }
  found.folders.add(dir);
  if (service && !found.services.includes(service)) found.services.push(service);
}

for (const [dir, service] of Object.entries(serviceFolders)) {
  const names = videos(path.join(root, dir));
  for (const name of names) add(dir, name, service);
  if (names.length > 0) console.log(`${dir}: ${names.length}`);
}
for (const dir of looseFolders) {
  const names = videos(path.join(root, dir));
  for (const name of names) add(dir, name);
  if (names.length > 0) console.log(`${dir}: ${names.length}`);
}

if (plan.size === 0) {
  console.log("роликов в папках нет — переносить нечего");
  process.exit(0);
}

// оригинал из assets/raw надёжнее копии: её могли пережать при пересылке
if (existsSync(rawDir)) {
  for (const name of videos(rawDir)) {
    const item = plan.get(keyOf(name));
    if (item) item.file = path.join(rawDir, name);
  }
}

console.log(`\nроликов к переносу: ${plan.size}`);

// ——— подготовка ———

mkdirSync(cacheDir, { recursive: true });

function ffmpeg(args: string[]) {
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
}

function prepare(item: Planned): { video: string; poster: string } {
  const base = path.basename(item.file).replace(/\.[^.]+$/, "");
  const video = path.join(cacheDir, `${base}.mp4`);
  const poster = path.join(cacheDir, `${base}-poster.jpg`);

  if (!existsSync(video)) {
    ffmpeg([
      "-i",
      item.file,
      "-t",
      String(MAX_SECONDS),
      "-an",
      // длинная сторона до 1280, обе стороны чётные — иначе H.264 не соберётся
      "-vf",
      "scale='if(gt(iw,ih),min(1280,iw),-2)':'if(gt(iw,ih),-2,min(1280,ih))'",
      "-c:v",
      "libx264",
      "-preset",
      "slow",
      "-crf",
      "28",
      "-pix_fmt",
      "yuv420p",
      "-movflags",
      "+faststart",
      video,
    ]);
  }

  if (!existsSync(poster)) {
    // берём кадр из середины, а не с начала: ролики, смонтированные в
    // редакторе, открываются заставкой с логотипом, и обложкой стала бы она
    const duration = Number(
      execFileSync("ffprobe", [
        "-v",
        "error",
        "-show_entries",
        "format=duration",
        "-of",
        "csv=p=0",
        video,
      ]).toString(),
    );
    const from = Math.max(0, duration * 0.35);
    ffmpeg([
      "-ss",
      from.toFixed(2),
      "-i",
      video,
      "-t",
      "4",
      "-vf",
      "thumbnail=60",
      "-frames:v",
      "1",
      "-q:v",
      "2",
      poster,
    ]);
  }

  return { video, poster };
}

// ——— заливка ———

const payload = await getPayload({ config });

const services = await payload.find({ collection: "services", locale: "pt", limit: 100, depth: 0 });
const serviceIds = new Map(services.docs.map((doc) => [doc.slug, doc.id]));

const last = await payload.find({ collection: "videos", sort: "-order", limit: 1, depth: 0 });
let order = (last.docs[0]?.order ?? 0) + 1;

let added = 0;
let linked = 0;
let skipped = 0;

for (const item of plan.values()) {
  const ids = item.services
    .map((slug) => serviceIds.get(slug))
    .filter((id): id is number => id !== undefined);

  const { video, poster } = prepare(item);
  const filename = path.basename(video);

  const existing = await payload.find({
    collection: "videos",
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
  });
  const found = existing.docs[0];
  // ролики из папки «команда» — с бригадой в кадре: им место на странице «О компании»
  const team = item.folders.has("команда");

  if (found) {
    // ролик уже в базе, а галочки ещё нет — ставим; снимать её скрипт не умеет
    if (team && !found.team) {
      await payload.update({ collection: "videos", id: found.id, data: { team } });
    }
    const current = (found.services ?? []).map((value) =>
      typeof value === "object" ? value.id : value,
    );
    const merged = [...new Set([...current, ...ids])];
    if (merged.length > current.length) {
      await payload.update({ collection: "videos", id: found.id, data: { services: merged } });
      linked += 1;
    } else {
      skipped += 1;
    }
    continue;
  }

  const category =
    categoryByFolder.find((row) => item.folders.has(row.folder))?.category ?? "process";
  const cover = await payload.create({
    collection: "media",
    filePath: poster,
    data: { category, inGallery: false, posterOnly: true, order: 0 },
  });

  await payload.create({
    collection: "videos",
    filePath: video,
    data: { poster: cover.id, services: ids, team, inGallery: true, showOnHome: false, order },
  });

  const size = (statSync(video).size / 1e6).toFixed(1);
  console.log(`  ${filename} — ${size} МБ`);
  order += 1;
  added += 1;
}

console.log(`\nдобавлено ${added}, дописано услуг у ${linked}, без изменений ${skipped}`);
console.log("подписи, обложки и «показывать на главной» — в админке, раздел «Видео»");
process.exit(0);
