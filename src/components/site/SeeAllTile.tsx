import { Link } from "@/i18n/navigation";
import { Photo } from "@/components/ui/Photo";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { GalleryPhoto } from "@/lib/content";

type SeeAllTileProps = {
  href: string;
  /** Крупно: «Смотреть все» */
  title: string;
  /** Мелко под ним: куда ведёт — «Все фотографии», «Все видео» */
  text: string;
  /** Кадр под затемнением: плитка выглядит продолжением ряда, а не пустой ячейкой */
  cover?: GalleryPhoto | null;
};

/**
 * Последняя плитка превью фото или видео на странице: ведёт в полную галерею.
 * Размер задаёт ячейка сетки — плитка встаёт вровень с соседними кадрами.
 */
export function SeeAllTile({ href, title, text, cover }: SeeAllTileProps) {
  return (
    <Link
      href={href}
      className="group bg-surface-strong relative flex size-full cursor-pointer overflow-hidden"
    >
      {cover && (
        <Photo
          photo={cover}
          alt=""
          sizes="(max-width: 1024px) 50vw, 25vw"
          className="absolute inset-0 size-full object-cover blur-[2px] transition-transform duration-500 ease-out group-hover:scale-[1.06]"
        />
      )}
      <span className="relative flex size-full flex-col items-center justify-center gap-2 bg-black/55 p-4 text-center text-white transition-colors duration-300 group-hover:bg-black/65">
        <span className="flex items-center gap-1.5 text-base font-bold tracking-[-0.02em] whitespace-nowrap sm:text-lg lg:text-xl">
          {title}
          <ArrowRightIcon className="size-5 transition-transform duration-300 ease-out group-hover:translate-x-1" />
        </span>
        <span className="text-[0.875rem] text-white/75">{text}</span>
      </span>
    </Link>
  );
}
