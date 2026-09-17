"use client";

import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { MoonIcon, SunIcon } from "@/components/ui/icons";

type Theme = "light" | "dark";

const THEME_EVENT = "cargo:themechange";

/** Источник правды — сам документ: data-theme на <html>, который ставит inline-скрипт в layout. */
function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", onChange);
  window.addEventListener(THEME_EVENT, onChange);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener(THEME_EVENT, onChange);
  };
}

function getTheme(): Theme {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "dark" || explicit === "light") return explicit;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

/** На сервере темы ещё нет — рисуем светлый вариант, до гидрации иконка всё равно не кликается. */
function getServerTheme(): Theme {
  return "light";
}

export function ThemeToggle({ className = "" }: { className?: string }) {
  const t = useTranslations("theme");
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);
  const isDark = theme === "dark";

  function toggle() {
    const next: Theme = isDark ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? t("toLight") : t("toDark")}
      className={`rounded-control border-border text-text-secondary hover:text-text flex size-11 cursor-pointer items-center justify-center border transition-colors duration-200 ${className}`}
    >
      {isDark ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
    </button>
  );
}

/** На сервере layout-эффектов нет, а в браузере тему надо поставить до отрисовки. */
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * Применяет сохранённую тему, если инлайн-скрипт из макета не отработал.
 *
 * Так бывает на странице 404: её содержимое Next рисует уже в браузере,
 * а <script> при такой отрисовке не исполняется. Без этого человек с выбранной
 * светлой темой увидел бы тёмную страницу — и наоборот.
 */
export function ThemeFromStorage() {
  useBeforePaint(() => {
    if (document.documentElement.dataset.theme) return;

    try {
      const stored = localStorage.getItem("theme");
      if (stored !== "dark" && stored !== "light") return;

      document.documentElement.dataset.theme = stored;
      window.dispatchEvent(new Event(THEME_EVENT));
    } catch {
      // хранилище закрыто — остаётся системная тема
    }
  }, []);

  return null;
}
