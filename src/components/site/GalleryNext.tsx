import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { ArrowRightIcon, PlayIcon } from "@/components/ui/icons";
import type { GalleryPhoto } from "@/lib/content";

type GalleryNextProps = {
  href: string;
  title: string;
  text: string;
  cover?: GalleryPhoto | null;
  /** Знак «смотреть» поверх обложки — для перехода к роликам */
  play?: boolean;
};

/**
 * Переход в конце галереи на соседнюю: с фотографий — к роликам, с роликов — к
 * фотографиям. Досмотрел до конца — значит, интересно; не даём упереться в подвал.
 */
export function GalleryNext({ href, title, text, cover, play = false }: GalleryNextProps) {
  return (
    <Link
      href={href}
      className="group border-border hover:border-info hover:shadow-card rounded-card mt-14 flex cursor-pointer flex-col overflow-hidden border transition duration-300 ease-out hover:-translate-y-1 sm:flex-row lg:mt-20"
    >
      <span className="bg-surface-strong relative block aspect-[16/9] overflow-hidden sm:aspect-[4/3] sm:w-[20rem] sm:shrink-0">
        {cover && (
          <Photo
            photo={cover}
            alt=""
            sizes="(max-width: 640px) 100vw, 22rem"
            className="size-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        )}
        {play && (
          <span
            aria-hidden
            className="bg-surface/90 text-action shadow-card absolute top-1/2 left-1/2 flex size-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-transform duration-300 ease-out group-hover:scale-110"
          >
            <PlayIcon className="ml-0.5 size-6" />
          </span>
        )}
      </span>
      <span className="flex flex-1 items-center justify-between gap-4 p-6 lg:p-8">
        <span className="flex flex-col gap-1.5">
          <span className="text-[1.375rem] font-bold tracking-[-0.02em] lg:text-2xl">{title}</span>
          <span className="text-text-muted text-[0.9375rem]">{text}</span>
        </span>
        <ArrowRightIcon className="text-info size-6 shrink-0 transition-transform duration-300 ease-out group-hover:translate-x-1" />
      </span>
    </Link>
  );
}
