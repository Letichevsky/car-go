/**
 * Главные фото услуг — кадр первого экрана рядом с заголовком и заявкой.
 *
 * Отобраны вручную из медиатеки: красивая квартира или дом, где идёт работа,
 * у каждой услуги свой кадр. Дальше главное фото меняют в админке, в карточке
 * услуги («Главное фото»), — поэтому скрипт заполняет только пустые поля и выбор
 * заказчика не перетирает.
 *
 *   npm run import:covers        локальная база
 *   npm run neon:covers          Neon (после neon:photos — кадры должны быть в медиатеке)
 *   npm run import:covers -- --force   перезаписать и то, что уже выбрано
 */
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

/** Английский адрес услуги → снимок (имя файла без расширения) */
const COVERS: Record<string, string> = {
  "house-moves": "IMG_2405", // гостиная с бирюзовым диваном, в глубине — наш человек
  "full-service-moves": "IMG_2318", // вилла, команда, упакованная мебель и фургон
  packing: "IMG_2320", // квартира, мебель в плёнке
  "furniture-assembly": "IMG_2424", // собранная кровать в светлой спальне
  loading: "IMG_2416", // кузов, плотно загруженный до потолка
  "equipment-transport": "IMG_2295", // команда у тяжёлого старинного шкафа
  "office-moves": "IMG_2393", // офис, мебель упакована на тележках
  delivery: "IMG_2269", // склад, тележка с покупками
};

const force = process.argv.includes("--force");
const payload = await getPayload({ config });

const { docs: services } = await payload.find({
  collection: "services",
  locale: "en",
  limit: 100,
  depth: 0,
});

let set = 0;
let kept = 0;
let missing = 0;

for (const service of services) {
  const file = COVERS[service.slug];
  if (!file) continue;

  if (service.cover && !force) {
    kept += 1;
    continue;
  }

  // Payload дописывает «-1», если такое имя уже занято (например, файлом в локальной папке)
  const { docs } = await payload.find({
    collection: "media",
    where: { filename: { like: file }, posterOnly: { not_equals: true } },
    limit: 10,
    depth: 0,
  });
  const exact = new RegExp(`^${file}(-\\d+)?\\.`, "i");
  const photo = docs.find((doc) => exact.test(doc.filename ?? ""));
  if (!photo) {
    console.log(`  ${service.slug}: в медиатеке нет ${file}`);
    missing += 1;
    continue;
  }

  await payload.update({ collection: "services", id: service.id, data: { cover: photo.id } });
  console.log(`  ${service.slug} → ${photo.filename}`);
  set += 1;
}

console.log(`\nпоставлено ${set}, уже выбраны в админке ${kept}, не найдено ${missing}`);
process.exit(0);
