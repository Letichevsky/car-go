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

/**
 * Демо в рамке портфолио: тема админки приходит в адресе (`?theme=dark|light`).
 * Payload берёт тему из своей куки `payload-theme` — и на сервере, и в браузере
 * (без неё переключается по системной настройке). Ставим её сами: с SameSite=None
 * и Partitioned, иначе браузер не сохранит куку внутри чужой рамки. В текущий
 * запрос она подставляется сразу, чтобы первая же страница была в нужной теме.
 */
function demoAdmin(request: NextRequest) {
  const theme = request.nextUrl.searchParams.get("theme");
  if (theme !== "dark" && theme !== "light") return NextResponse.next();

  const headers = new Headers(request.headers);
  const rest = (headers.get("cookie") ?? "")
    .split(";")
    .map((part) => part.trim())
    .filter((part) => part && !part.startsWith("payload-theme="));
  headers.set("cookie", [...rest, `payload-theme=${theme}`].join("; "));

  const response = NextResponse.next({ request: { headers } });
  response.cookies.set("payload-theme", theme, {
    path: "/",
    sameSite: "none",
    secure: true,
    partitioned: true,
    maxAge: 60 * 60 * 24 * 365,
  });
  return response;
}

export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/admin")) {
    return process.env.DEMO_MODE === "1" ? demoAdmin(request) : NextResponse.next();
  }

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
  // демо: `/admin` тоже проходит через прокси — там ставится тема (см. demoAdmin)
  matcher: ["/((?!api|_next|_vercel|photos|.*\\..*).*)"],
};
