/**
 * Новый пароль пользователю админки — вместо письма «забыли пароль».
 *
 * Почты у проекта нет и не планируется: заявки с сайта уходят в WhatsApp, а
 * ради одной кнопки в админке заводить почтовый сервис и подтверждать домен
 * незачем. Забытый пароль меняется этой командой: она придумывает случайный,
 * пишет его в базу и один раз печатает — дальше его диктуют заказчику, а он
 * меняет пароль у себя в «Профиле».
 *
 *   npm run user:password -- pasha@example.com      локальная база
 *   npm run neon:user -- pasha@example.com          боевая
 */
import { randomBytes } from "node:crypto";
import { getPayload } from "payload";
import config from "../src/payload.config.ts";

const email = process.argv[2]?.trim().toLowerCase();

if (!email) {
  console.log("нужна почта: npm run user:password -- pasha@example.com");
  process.exit(1);
}

const payload = await getPayload({ config });

const { docs } = await payload.find({
  collection: "users",
  where: { email: { equals: email } },
  limit: 1,
  depth: 0,
});

const user = docs[0];

if (!user) {
  const all = await payload.find({ collection: "users", limit: 50, depth: 0 });
  console.log(`пользователя «${email}» в базе нет`);
  if (all.docs.length > 0) console.log(`есть: ${all.docs.map((doc) => doc.email).join(", ")}`);
  process.exit(1);
}

/* Без l, I, O, 0, 1: пароль диктуют голосом, похожие знаки в нём только мешают */
const alphabet = "abcdefghijkmnpqrstuvwxyz23456789";
const password = Array.from(randomBytes(12), (byte) => alphabet[byte % alphabet.length]).join("");

await payload.update({ collection: "users", id: user.id, data: { password } });

console.log(`\n${email}\nновый пароль: ${password}`);
console.log("\nпоказать один раз и попросить поменять в «Профиле»");
process.exit(0);
