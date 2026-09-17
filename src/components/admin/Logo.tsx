import brand from "@/data/brand.json";

/**
 * Знак Car-Go! на экране входа в админку.
 *
 * Файлов два, как и на сайте: у тёмного варианта инвертировано серое, поэтому
 * дом и подпись не пропадают на тёмном фоне. Какой показать, решает CSS
 * в `custom.css` по теме админки.
 *
 * Картинка отдаётся готовым файлом через `<picture>`, как и везде на сайте:
 * рантайм-оптимизация у нас выключена, оптимизировать тут нечего.
 */
export function Logo() {
  const size = { width: brand.logo.width, height: brand.logo.height };

  return (
    <span className="cargo-logo">
      <picture>
        <img src="/brand/logo-light.png" alt="Car-Go!" {...size} className="cargo-logo__light" />
      </picture>
      <picture>
        <img src="/brand/logo-dark.png" alt="" aria-hidden {...size} className="cargo-logo__dark" />
      </picture>
    </span>
  );
}
