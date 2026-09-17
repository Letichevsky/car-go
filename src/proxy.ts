import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // всё, кроме статики, файлов Next и служебных путей.
  // `admin` — админка Payload: она живёт вне локалей, префикс языка ей не нужен
  matcher: ["/((?!api|admin|_next|_vercel|photos|.*\\..*).*)"],
};
