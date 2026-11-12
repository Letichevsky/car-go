import { GallerySkeleton } from "@/components/site/GallerySkeleton";

/** Пока страница роликов собирается — её скелетон, шапка уже на месте */
export default function Loading() {
  return <GallerySkeleton kind="videos" />;
}
