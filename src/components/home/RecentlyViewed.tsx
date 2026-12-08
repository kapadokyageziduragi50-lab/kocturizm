"use client";

import { History } from "lucide-react";
import type { Tour } from "@/data/tours";
import { recent } from "@/lib/local-list";
import { TourCard } from "@/components/tours/TourCard";

export function RecentlyViewed({ tours }: { tours: Tour[] }) {
  const slugs = recent.useList();
  const list = slugs.map((s) => tours.find((t) => t.slug === s)).filter((t): t is Tour => !!t).slice(0, 4);
  if (!list.length) return null;
  return (
    <section aria-labelledby="son-bakilanlar">
      <div className="mb-5 flex items-center gap-2"><History className="size-6 text-navy" aria-hidden /><h2 id="son-bakilanlar" className="text-2xl font-extrabold text-navy">Son Baktıklarınız</h2></div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{list.map((t) => <TourCard key={t.slug} tour={t} />)}</div>
    </section>
  );
}
