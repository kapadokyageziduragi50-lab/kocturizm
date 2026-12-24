"use client";

import { useEffect, useState } from "react";
import { CalendarDays, CircleHelp, FileText, Info, ListChecks, Map, Sparkles, Star, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  ["one-cikanlar", "Genel"], ["program", "Program"], ["dahil", "Dahil / Hariç"], ["tarihler", "Tarihler"], ["sozlesme", "Sözleşme"], ["yorumlar", "Yorumlar"], ["sss", "SSS"],
];
const icons: Record<string, LucideIcon> = { "one-cikanlar": Info, program: Map, dahil: ListChecks, tarihler: CalendarDays, sozlesme: FileText, yorumlar: Star, sss: CircleHelp };

/** Tur sayfası sekmeleri: yapışkan, hap biçimli; ekrandaki bölüm vurgulanır. */
export function SectionNav({ hide = [], extra, highlightsLate }: { hide?: string[]; extra?: { id: string; label: string }; highlightsLate?: boolean }) {
  const base = highlightsLate ? [items[1], items[0], ...items.slice(2)] : items;
  const list = (extra ? base.flatMap((it) => (it[0] === "dahil" ? [it, [extra.id, extra.label]] : [it])) : base).filter(([id]) => !hide.includes(id));
  const ids = list.map(([id]) => id).join(",");
  const [active, setActive] = useState(list[0]?.[0] ?? "");
  useEffect(() => {
    const onScroll = () => {
      const all = ids.split(",");
      // Üst menünün altındaki çizgiyi geçmiş son bölüm etkin sayılır
      const passed = all.filter((id) => { const el = document.getElementById(id); return el && el.getBoundingClientRect().top <= 220; });
      setActive(passed.sort((a, b) => document.getElementById(b)!.getBoundingClientRect().top - document.getElementById(a)!.getBoundingClientRect().top)[0] ?? all[0]);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [ids]);
  return (
    <nav aria-label="Sayfa bölümleri" className="sticky top-16 z-20 -mx-4 overflow-x-auto bg-white/95 px-4 py-2 backdrop-blur sm:top-[112px]">
      <ul className="inline-flex min-w-full gap-1 whitespace-nowrap rounded-2xl bg-slate-100 p-1">
        {list.map(([id, label]) => {
          const Icon = icons[id] ?? Sparkles;
          const on = id === active;
          return (
            <li key={id} className="flex-1">
              <a href={`#${id}`} aria-current={on ? "location" : undefined} className={cn("flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold transition-colors", on ? "bg-navy text-white shadow" : "text-slate-600 hover:bg-white hover:text-navy")}>
                <Icon className="size-4" aria-hidden />{label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
