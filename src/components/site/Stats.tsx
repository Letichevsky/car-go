import { getLocale } from "next-intl/server";
import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/i18n/routing";
import { getStats } from "@/lib/content";

/**
 * Полоса с крупными цифрами между первым экраном и услугами.
 * Числа добегают до значения, когда полоса появляется на экране.
 *
 * Сами цифры и подписи — из админки: заказчик правит их сам, не дожидаясь
 * разработчика. «Считать от» задаёт начало отсчёта: у нуля счётчик бежит вниз
 * от большого числа, иначе ноль читался бы как пустое место, а не как обещание.
 */
export async function Stats() {
  const locale = await getLocale();
  const items = await getStats(locale as Locale);

  if (items.length === 0) return null;

  return (
    <section className="border-border border-y">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-2 lg:grid-cols-4">
        {items.map((stat, index) => (
          <Reveal
            key={stat.label}
            from="up"
            delay={index * 90}
            className={`border-border px-5 py-7 lg:px-8 lg:py-9 ${
              index % 2 === 0 ? "border-r" : ""
            } ${index < 2 ? "border-b lg:border-b-0" : ""} lg:border-r lg:last:border-r-0`}
          >
            <div className="flex flex-col gap-2">
              <span
                className={`text-[2rem] leading-none font-bold tracking-[-0.04em] whitespace-nowrap sm:text-[2.25rem] lg:text-[3rem] ${
                  stat.accent ? "text-action" : ""
                }`}
              >
                <CountUp to={stat.value} from={stat.countFrom} />
                {stat.suffix}
              </span>
              <span className="text-text-muted text-[0.9375rem] leading-snug">{stat.label}</span>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
