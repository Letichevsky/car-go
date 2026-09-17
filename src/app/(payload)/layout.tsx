import type { ServerFunctionClient } from "payload";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import config from "@payload-config";
import { handleServerFunctions, RootLayout } from "@payloadcms/next/layouts";
import { importMap } from "./admin/importMap.js";
import "@payloadcms/next/css";
import "./custom.css";

/**
 * Корневой макет админки — каркас из Payload. Своего здесь два: шрифт сайта
 * (переменная вешается на `<html>`, дальше её подхватывает `--font-body`
 * в custom.css) и сам custom.css с цветами Car-Go!.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "latin-ext", "cyrillic-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-jakarta",
});

const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({ ...args, config, importMap });
};

export default function PayloadLayout({ children }: { children: ReactNode }) {
  return (
    <RootLayout
      config={config}
      importMap={importMap}
      serverFunction={serverFunction}
      htmlProps={{ className: jakarta.variable }}
    >
      {children}
    </RootLayout>
  );
}
