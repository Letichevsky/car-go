"use client";

import type { DefaultCellComponentProps } from "payload";

/**
 * Галочка в таблице — словом «Да» или «Нет» на цветной плашке.
 *
 * Payload пишет на этом месте «правда» и «ложь»: так говорят программисты,
 * а не человек, который проверяет, видна ли фотография на сайте.
 */
export function BoolCell({ cellData }: DefaultCellComponentProps) {
  const on = cellData === true;
  return (
    <span className="cargo-bool" data-on={on}>
      {on ? "Да" : "Нет"}
    </span>
  );
}
