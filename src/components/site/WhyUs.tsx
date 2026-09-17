import { getLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { getHome } from "@/lib/content";
import {
  AwardIcon,
  BoxIcon,
  CheckIcon,
  PinIcon,
  RouteIcon,
  ShieldIcon,
  TruckIcon,
  UsersIcon,
  WeightIcon,
} from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Восемь причин.
 *
 * Порядок иконок совпадает с порядком `why.items` в переводах — если менять
 * список, менять надо оба места. Последняя карточка выделена акцентом: так было
 * сделано под «без доплат», после правок заказчика от 2026-09-14 там «один
 * подрядчик» — выделение оставлено как было.
 */
const icons = [
  AwardIcon,
  BoxIcon,
  ShieldIcon,
  WeightIcon,
  UsersIcon,
  TruckIcon,
  PinIcon,
  RouteIcon,
];
const ACCENT = icons.length - 1;

export async function WhyUs() {
  const locale = await getLocale();
  const { why } = await getHome(locale as Locale);
  const items = why.items;

  return (
    <section
      id="why"
      data-analytics-zone="why"
      className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-14 lg:py-16"
    >
      <Reveal from="up">
        <div className="mb-8 flex flex-col gap-2">
          <h2 className="text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">{why.title}</h2>
          <p className="text-text-muted max-w-[38rem] text-[0.9375rem] leading-relaxed">
            {why.subtitle}
          </p>
        </div>
      </Reveal>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => {
          const Icon = icons[index] ?? CheckIcon;
          const accent = index === ACCENT;

          return (
            <li
              key={item.title}
              className={`rounded-card h-full border p-5 ${
                accent ? "border-action/40 bg-action/5" : "border-border"
              }`}
            >
              <Reveal from="up" delay={index * 50} className="flex h-full flex-col gap-3">
                <span
                  className={`rounded-control flex size-11 items-center justify-center ${
                    accent ? "bg-action text-on-action" : "bg-surface-strong text-info"
                  }`}
                >
                  <Icon className="size-[1.375rem]" />
                </span>
                <h3 className="text-[1.0625rem] leading-snug font-bold">{item.title}</h3>
                <p className="text-text-muted text-[0.9375rem] leading-relaxed">{item.text}</p>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
