import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { FavoritesList } from "@/components/tours/FavoritesList";
import { getTours } from "@/lib/tour-store";

export const metadata: Metadata = { title: "Favorilerim", robots: { index: false } };

export default function FavoritesPage() {
  return (<><PageHero title="Favorilerim" crumb="Favoriler" description="Beğendiğiniz turlar bu tarayıcıda saklanır." /><div className="mx-auto max-w-7xl px-4 py-10"><FavoritesList tours={getTours()} /></div></>);
}
