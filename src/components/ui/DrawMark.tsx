"use client";

import { useEffect, useRef } from "react";
import { VLMark } from "@/components/ui/VLMark";

/** Ритм — как на letichevsky.com: 4 с покоя, 4 с обводки */
const HOLD_MS = 4000;
const DRAW_MS = 4000;
const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * Знак VL, который сам «рисуется». Перенесён из `vl-signature` (источник правды —
 * репозиторий `vl`): подпись одинаковая на всех работах, поведение не меняем.
 *
 *  • сам по себе: 4 с покоя → 4 с обводки (линии стираются и рисуются заново) → по кругу;
 *  • наведение (слушаем ссылку, в которой лежит знак): начатая обводка доходит до конца,
 *    новая не начинается, пока курсор на знаке; после ухода — снова пауза, потом обводка,
 *    иначе она читалась бы как реакция на уход курсора;
 *  • притемнение по наведению — забота родителя;
 *  • prefers-reduced-motion — знак статичный.
 *
 * Цикл на таймерах, а не `animation: infinite`: CSS-цикл нельзя придержать до ухода
 * курсора, не оборвав его посередине.
 */
export function DrawMark({ className }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const wrap = ref.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const paths = Array.from(wrap.querySelectorAll("path"));
    const target = wrap.closest("a") ?? wrap;

    let hovered = false;
    let playing = false;
    let waiting = false; // пора рисовать, но курсор на знаке
    let timer = 0;
    let running: Animation[] = [];

    const schedule = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(play, HOLD_MS);
    };

    function play() {
      if (hovered) {
        waiting = true;
        return;
      }
      playing = true;
      // Штрих длиной в путь и разрыв в половину: сдвиг на 150% прогоняет разрыв
      // через всю линию — она стирается и рисуется заново
      running = paths.map((path) =>
        path.animate(
          [
            { strokeDasharray: "100% 50%", strokeDashoffset: "0" },
            { strokeDasharray: "100% 50%", strokeDashoffset: "150%" },
          ],
          { duration: DRAW_MS, easing: EASE },
        ),
      );
      Promise.all(running.map((animation) => animation.finished))
        .then(() => {
          playing = false;
          running = [];
          schedule();
        })
        .catch(() => {}); // отменено при размонтаже
    }

    const onEnter = (event: PointerEvent) => {
      if (event.pointerType === "mouse") hovered = true;
    };
    const onLeave = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      hovered = false;
      if (waiting && !playing) {
        waiting = false;
        schedule();
      }
    };

    schedule();
    target.addEventListener("pointerenter", onEnter);
    target.addEventListener("pointerleave", onLeave);

    return () => {
      window.clearTimeout(timer);
      running.forEach((animation) => animation.cancel());
      target.removeEventListener("pointerenter", onEnter);
      target.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <span ref={ref} className="inline-flex">
      <VLMark className={className} />
    </span>
  );
}
