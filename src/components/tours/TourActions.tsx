"use client";

import { GitCompareArrows, Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { compare, favorites } from "@/lib/local-list";
import { cn } from "@/lib/utils";

export function TourActions({ slug, title, className, hideCompare }: { slug: string; title: string; className?: string; hideCompare?: boolean }) {
  const favs = favorites.useList();
  const cmp = compare.useList();
  const router = useRouter();
  // Karşılaştırmaya eklenince karşılaştırma ekranı açılır; ikinci tur oradaki sağ listeden seçilir
  const toggleCompare = () => { const adding = !cmp.includes(slug); compare.toggle(slug); if (adding) router.push("/karsilastir"); };
  const isFav = favs.includes(slug), isCmp = cmp.includes(slug);
  const base = "inline-flex size-10 items-center justify-center rounded-full bg-white/95 shadow ring-1 ring-black/5 hover:bg-white";
  return (
    <div className={cn("absolute z-10 flex gap-2", className)}>
      <button type="button" aria-pressed={isFav} aria-label={`${title} — ${isFav ? "favorilerden çıkar" : "favorilere ekle"}`} onClick={() => favorites.toggle(slug)} className={base}>
        <Heart className={cn("size-5", isFav ? "fill-rose-500 text-rose-500" : "text-slate-600")} />
      </button>
      {!hideCompare && <button type="button" aria-pressed={isCmp} disabled={!isCmp && cmp.length >= compare.max} title={!isCmp && cmp.length >= compare.max ? `En fazla ${compare.max} tur karşılaştırılabilir` : undefined}
        aria-label={`${title} — ${isCmp ? "karşılaştırmadan çıkar" : "karşılaştırmaya ekle"}`} onClick={toggleCompare} className={cn(base, isCmp && "bg-navy text-white hover:bg-navy", "disabled:opacity-40")}>
        <GitCompareArrows className={cn("size-5", isCmp ? "text-white" : "text-slate-600")} />
      </button>}
    </div>
  );
}
