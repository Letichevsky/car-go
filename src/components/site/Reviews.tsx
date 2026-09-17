import { getLocale } from "next-intl/server";
import { StarIcon } from "@/components/ui/icons";
import { Reveal } from "@/components/ui/Reveal";
import type { Locale } from "@/i18n/routing";
import { getHome, getReviews } from "@/lib/content";

/**
 * Отзывы приходят из админки — первая секция, которую заказчик ведёт сам.
 * Показываются только отмеченные «показывать на сайте»; пока таких нет,
 * секции на странице не появляется вовсе.
 *
 * Контент берём локальным API Payload, без похода по сети: страница статическая,
 * запрос уходит в базу в момент сборки, а после правки в админке страницу
 * пересобирает хук коллекции (`src/lib/revalidate.ts`).
 *
 * Разметки Review в schema.org здесь намеренно нет: отзывы с собственного сайта
 * компании Google в звёзды выдачи не берёт.
 */
export async function Reviews() {
  const locale = await getLocale();
  const [reviews, home] = await Promise.all([
    getReviews(locale as Locale),
    getHome(locale as Locale),
  ]);
  if (reviews.length === 0) return null;

  return (
    <section
      id="reviews"
      data-analytics-zone="reviews"
      className="mx-auto w-full max-w-7xl px-5 py-14 lg:px-14 lg:py-16"
    >
      <Reveal from="up">
        <div className="mb-8 flex flex-col gap-2">
          <h2 className="text-[1.75rem] font-bold tracking-[-0.035em] lg:text-4xl">
            {home.reviews.title}
          </h2>
          <p className="text-text-muted max-w-[38rem] text-[0.9375rem] leading-relaxed">
            {home.reviews.subtitle}
          </p>
        </div>
      </Reveal>

      <div className="grid gap-4 md:grid-cols-3">
        {reviews.map((review, index) => (
          <Reveal key={review.id} from="up" delay={index * 80}>
            <figure className="border-border rounded-card flex h-full flex-col gap-4 border p-6">
              <span className="text-chevron flex gap-0.5" aria-hidden>
                {Array.from({ length: 5 }).map((_, star) => (
                  <StarIcon key={star} className="size-4" />
                ))}
              </span>
              <blockquote className="text-[0.9375rem] leading-relaxed">{review.text}</blockquote>
              <figcaption className="text-text-muted mt-auto text-[0.875rem] font-semibold">
                {review.author} · {review.city}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
