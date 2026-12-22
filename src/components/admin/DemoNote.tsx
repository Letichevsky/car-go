import { DEMO_MODE } from "../../demo";

/**
 * Плашка демо-копии над памяткой: посетитель портфолио сразу понимает, что
 * правки здесь пробовать можно, но сохраняться они не будут. Вне демо — пусто.
 */
export function DemoNote() {
  if (!DEMO_MODE) return null;
  return (
    <section className="cargo-hints cargo-hints--demo">
      <h2 className="cargo-hints__title">Демо-версия админки</h2>
      <p className="cargo-hints__lead">
        Это копия админки сайта Car-Go! для портфолио. Открывайте любые разделы и правьте поля — но
        кнопки «Сохранить» и «Опубликовать» здесь ничего не меняют.
      </p>
    </section>
  );
}
