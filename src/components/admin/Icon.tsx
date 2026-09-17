/**
 * Мелкий знак в хлебных крошках админки.
 *
 * Здесь не лого целиком: Payload даёт под него квадрат 16×16 (`.step-nav__home`),
 * и широкая подпись «MUDANÇAS & MULTI SERVIÇO» в нём превращалась в мазок —
 * картинку сплющивало по ширине. Поэтому тот же квадратный знак, что стоит
 * на вкладке браузера (`src/app/icon.svg`): на таком размере он читается.
 *
 * Разметка вписана в файл, а не подключена картинкой: полкилобайта, зато
 * без запроса и без зависимости от адреса файла.
 */
export function Icon() {
  return (
    <svg viewBox="0 0 64 64" width="100%" height="100%" role="img" aria-label="Car-Go!">
      <rect width="64" height="64" rx="12" fill="#0b0d10" />
      <text
        x="32"
        y="43"
        textAnchor="middle"
        fontFamily="Helvetica Neue, Helvetica, Arial, sans-serif"
        fontSize="30"
        fontWeight="800"
        letterSpacing="-1"
        fill="#f03a34"
      >
        GO!
      </text>
    </svg>
  );
}
