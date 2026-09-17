import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";

const handleLocales = createMiddleware(routing);

/**
 * Админка живёт вне локалей, по адресу `/admin`. Но человек, который уже сидит
 * на русской версии сайта, набирает `/ru/admin` — и упирался в «такой страницы
 * нет». Отправляем такой адрес на `/admin`, сохраняя всё, что идёт после:
 * `/ru/admin/collections/services` → `/admin/collections/services`.
 */
const localeAdmin = new RegExp(`^/(?:${routing.locales.join("|")})(/admin(?:/.*)?)$`);

export default function proxy(request: NextRequest) {
  const admin = localeAdmin.exec(request.nextUrl.pathname);

  if (admin) {
    const url = request.nextUrl.clone();
    url.pathname = admin[1];
    return NextResponse.redirect(url, 308);
  }

  return handleLocales(request);
}

export const config = {
  // всё, кроме статики, файлов Next и служебных путей.
  // `admin` — админка Payload: она живёт вне локалей, префикс языка ей не нужен
  matcher: ["/((?!api|admin|_next|_vercel|photos|.*\\..*).*)"],
};
