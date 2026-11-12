import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Отключает правила ESLint, конфликтующие с Prettier — форматирование только за Prettier.
  prettier,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // миграции генерирует Payload (`npx payload migrate:create`), руками их не правят
    "src/migrations/**",
  ]),
]);

export default eslintConfig;
