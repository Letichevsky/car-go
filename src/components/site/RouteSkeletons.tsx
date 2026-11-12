"use client";

/**
 * Скелетоны страниц для мгновенного отклика на переход (`NavigationSkeleton`).
 *
 * Каждый повторяет свою страницу по каркасу: тот же контейнер, те же отступы и
 * сетка первого экрана, строки — высотой ровно в строку настоящего текста.
 * Когда страница приходит, она встаёт на то же место, и глазу нечему прыгать.
 * Текста страницы здесь нет — его ещё не скачали, поэтому вместо строк плашки.
 */

const pulse = "bg-surface-strong motion-safe:animate-pulse";

/** Строка текста: высота — межстрочный интервал, плашка — высота самих букв */
function Line({ className, width }: { className: string; width: string }) {
  return (
    <span className={`flex items-center ${className}`}>
      <span className={`${pulse} block h-[68%] rounded-md`} style={{ width }} />
    </span>
  );
}

/** Заголовок первого экрана внутренних страниц: 2,25rem/1,1 → 3,25rem на десктопе */
function Title({ widths }: { widths: string[] }) {
  return (
    <span className="flex flex-col">
      {widths.map((width, index) => (
        <Line key={index} width={width} className="h-[2.475rem] lg:h-[3.575rem]" />
      ))}
    </span>
  );
}

/** Абзац 1,125rem с межстрочным relaxed */
function Lead({ widths }: { widths: string[] }) {
  return (
    <span className="flex max-w-[36rem] flex-col">
      {widths.map((width, index) => (
        <Line key={index} width={width} className="h-[1.828rem]" />
      ))}
    </span>
  );
}

/** Форма заявки: поле с кнопкой и подпись под ними */
function Form() {
  return (
    <span className="flex max-w-[34rem] flex-col gap-2.5">
      <span className="flex flex-col gap-2.5 sm:flex-row">
        <span className={`${pulse} rounded-control h-[3.25rem] flex-1`} />
        <span className={`${pulse} rounded-control h-[3.25rem] sm:w-44`} />
      </span>
      {/* подпись под формой: на телефоне переносится на вторую строку */}
      <span className="flex flex-col">
        <Line width="92%" className="h-[1.3rem]" />
        <Line width="48%" className="h-[1.3rem] sm:hidden" />
      </span>
    </span>
  );
}

function Breadcrumbs() {
  return (
    <span className="mb-6 flex h-5 items-center gap-2">
      <span className={`${pulse} h-3 w-16 rounded`} />
      <span className={`${pulse} h-3 w-40 rounded`} />
    </span>
  );
}

/** Карточки ниже первого экрана — чтобы под ним не было пустоты */
function Cards() {
  return (
    <section className="mx-auto w-full max-w-7xl px-5 pb-14 lg:px-14 lg:pb-16">
      <span className={`${pulse} mb-7 block h-9 w-72 max-w-full rounded-md lg:h-10`} />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <span key={index} className={`${pulse} rounded-card block h-36`} />
        ))}
      </div>
    </section>
  );
}

/** Услуга, город, «О компании»: крошки, заголовок, вступление, форма и кадр справа */
export function PageSkeleton() {
  return (
    <>
      <section className="mx-auto w-full max-w-7xl px-5 pt-6 pb-12 lg:px-14 lg:pt-10 lg:pb-16">
        <Breadcrumbs />
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <Title widths={["92%", "64%"]} />
            <Lead widths={["100%", "96%", "58%"]} />
            <Form />
          </div>
          <span className={`${pulse} block aspect-[4/3] lg:aspect-[5/4]`} />
        </div>
      </section>
      <Cards />
    </>
  );
}

/** Контакты: две равные колонки, справа карточка способов связи */
export function ContactsSkeleton() {
  return (
    <>
      <section className="mx-auto w-full max-w-7xl px-5 pt-6 pb-12 lg:px-14 lg:pt-10 lg:pb-16">
        <Breadcrumbs />
        <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-14">
          <div className="flex flex-col gap-6">
            <Title widths={["80%", "45%"]} />
            <Lead widths={["100%", "88%", "52%"]} />
            <Form />
          </div>
          <span className={`${pulse} rounded-card block h-80`} />
        </div>
      </section>
      <Cards />
    </>
  );
}

/** Главная: надзаголовок, крупный заголовок, подзаголовок, карточка формы и карточка цены */
export function HomeSkeleton() {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-5 pt-8 pb-[30vw] lg:grid-cols-[1.25fr_0.75fr] lg:gap-16 lg:px-14 lg:pt-16 lg:pb-36">
        <div className="flex flex-col gap-6">
          <span className={`${pulse} block h-4 w-56 rounded`} />
          <span className="flex flex-col">
            {["95%", "88%", "50%"].map((width, index) => (
              <Line key={index} width={width} className="h-[2.475rem] lg:h-[3.85rem]" />
            ))}
          </span>
          <Lead widths={["100%", "74%"]} />
          <span className="border-border bg-surface rounded-card flex max-w-[34rem] flex-col gap-4 border p-5">
            <Form />
            <span className="flex flex-col gap-2.5 sm:flex-row">
              <span className={`${pulse} rounded-control h-[3.25rem] sm:flex-1`} />
              <span className={`${pulse} rounded-control h-[3.25rem] sm:flex-1`} />
            </span>
          </span>
        </div>
        <span className={`${pulse} rounded-card hidden h-[30rem] lg:block`} />
      </div>
    </section>
  );
}
