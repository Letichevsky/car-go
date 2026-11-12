import { GallerySkeleton } from "@/components/site/GallerySkeleton";

/** Пока страница фотографий собирается — её скелетон, шапка уже на месте */
export default function Loading() {
  return <GallerySkeleton kind="photos" />;
}
