import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { CompareTable } from "@/components/tours/CompareTable";
import { getTours } from "@/lib/tour-store";

export const metadata: Metadata = { title: "Tur Karşılaştırma", robots: { index: false } };

export default function ComparePage() {
  return (<><PageHero title="Tur Karşılaştırma" crumb="Karşılaştır" description="En fazla 3 turu yan yana karşılaştırın." /><div className="mx-auto max-w-7xl px-4 py-10"><CompareTable tours={getTours()} /></div></>);
}
