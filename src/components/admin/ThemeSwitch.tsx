"use client";

import { useTheme } from "@payloadcms/ui";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

/**
 * Переключатель темы справа вверху — такой же, как на сайте.
 *
 * У Payload он спрятан в профиле, внизу длинной формы: заказчик его не нашёл.
 * Тема по умолчанию остаётся автоматической (какая в системе), кнопка просто
 * позволяет переключить её в один клик, и выбор Payload запоминает сам.
 */
export function ThemeSwitch() {
  const { setTheme, theme } = useTheme();
  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="cargo-theme"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Светлая тема" : "Тёмная тема"}
      title={isDark ? "Светлая тема" : "Тёмная тема"}
    >
      {isDark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}
