"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GitCompareArrows } from "lucide-react";
import { compare } from "@/lib/local-list";

export function CompareBar() {
  const list = compare.useList();
  const path = usePathname();
  // Karşılaştırma sayfasının kendisinde gereksiz
  if (!list.length || path === "/karsilastir") return null;
  return (
    <div className="fixed bottom-24 left-4 z-30 flex items-center gap-2 rounded-full bg-navy py-2 pl-4 pr-2 text-sm font-semibold text-white shadow-xl lg:bottom-6">
      <GitCompareArrows className="size-4" aria-hidden /> {list.length} tur seçildi
      <Link href="/karsilastir" className="rounded-full bg-action px-4 py-2 font-bold hover:bg-action-dark">Karşılaştır</Link>
      <button type="button" onClick={() => compare.clear()} aria-label="Seçimi temizle" className="inline-flex size-9 items-center justify-center rounded-full hover:bg-white/10">✕</button>
    </div>
  );
}
