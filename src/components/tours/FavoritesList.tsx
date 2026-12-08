"use client";

import Link from "next/link";
import type { Tour } from "@/data/tours";
import { favorites } from "@/lib/local-list";
import { TourCard } from "./TourCard";

export function FavoritesList({ tours }: { tours: Tour[] }) {
  const slugs = favorites.useList();
  const list = slugs.map((s) => tours.find((t) => t.slug === s)).filter((t): t is Tour => !!t);
  if (!list.length) return <p className="rounded-2xl border border-dashed p-10 text-center text-slate-600">Henüz favori turunuz yok. Tur kartlarındaki kalp simgesiyle ekleyin. <Link href="/turlar" className="font-semibold text-navy underline">Turlara göz atın.</Link></p>;
  return <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{list.map((t) => <TourCard key={t.slug} tour={t} />)}</div>;
}
