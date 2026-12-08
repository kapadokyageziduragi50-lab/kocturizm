import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { CartList } from "@/components/tours/CartList";
import { getTours } from "@/lib/tour-store";

export const metadata: Metadata = { title: "Sepetim", robots: { index: false } };

export default function CartPage() {
  return (
    <>
      <PageHero title="Sepetim" crumb="Sepetim" description="Seçtiğiniz turlar bu tarayıcıda saklanır." />
      <div className="mx-auto max-w-6xl px-4 py-10"><CartList tours={getTours()} /></div>
    </>
  );
}
