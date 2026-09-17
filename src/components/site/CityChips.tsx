import { PinIcon } from "@/components/ui/icons";
import { Link } from "@/i18n/navigation";
import type { CityChip } from "@/lib/content";

const chip =
  "rounded-control border-border-strong bg-bg inline-flex items-center gap-2 border px-3.5 py-2 text-[0.9375rem] font-semibold";

/**
 * Плашки городов — в блоке «Где мы работаем», на странице контактов и на самих
 * страницах городов.
 *
 * Город со своей страницей становится ссылкой: человеку есть куда пойти, а поиск
 * видит связь «город → страница про этот город». У города без страницы плашка
 * остаётся текстом, и блок от этого не разваливается.
 */
export function CityChips({ cities, all }: { cities: CityChip[]; all?: string }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {cities.map((city) => (
        <li key={city.name}>
          {city.slug ? (
            <Link
              href={`/${city.slug}`}
              className={`${chip} hover:border-info hover:text-info transition-colors duration-200`}
            >
              <PinIcon className="text-info size-4 shrink-0" />
              {city.name}
            </Link>
          ) : (
            <span className={chip}>
              <PinIcon className="text-info size-4 shrink-0" />
              {city.name}
            </span>
          )}
        </li>
      ))}

      {all && (
        <li className="rounded-control bg-action text-on-action inline-flex items-center px-3.5 py-2 text-[0.9375rem] font-bold">
          {all}
        </li>
      )}
    </ul>
  );
}
