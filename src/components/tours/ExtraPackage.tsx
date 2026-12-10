import { Building2, Gift, Motorbike, Pyramid, Sailboat, Ship, Tag, type LucideIcon } from "lucide-react";
import type { Tour } from "@/data/tours";

const icons: Record<string, LucideIcon> = { sehir: Building2, atv: Motorbike, tekne: Sailboat, piramit: Pyramid, nil: Ship };

/** Programın altında: ekstra turların listesi ve toplu alım paket fiyatı (tura özel `extraPackage`). */
export function ExtraPackage({ pkg }: { pkg: NonNullable<Tour["extraPackage"]> }) {
  return (
    <section id="ekstra-paket" aria-labelledby="ekstra-paket-b" className="scroll-mt-44 overflow-hidden rounded-2xl border-2 border-action shadow-md">
      <div className="flex items-center gap-3 bg-action px-5 py-3 text-white">
        <Gift className="size-6 shrink-0" aria-hidden />
        <h2 id="ekstra-paket-b" className="text-lg font-extrabold uppercase tracking-wide">{pkg.title}</h2>
      </div>
      <ul className="divide-y divide-action/15 bg-action/5">
        {pkg.items.map((it) => {
          const Icon = icons[it.icon] ?? Tag;
          return (
            <li key={it.text} className="flex items-center gap-3 px-5 py-3">
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-action shadow-sm ring-1 ring-action/25"><Icon className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1 text-sm font-semibold text-slate-800">{it.text}</span>
              <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-sm font-extrabold text-action ring-1 ring-black/5">{it.price}</span>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-col gap-2 border-t-2 border-action/30 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">Ayrı ayrı alındığında toplam <span className="font-bold text-slate-700">{pkg.regularPrice}</span></p>
        <p className="flex flex-wrap items-center gap-2"><span className="text-sm font-extrabold uppercase text-navy">{pkg.packageLabel}:</span> <span className="rounded-xl bg-action px-3 py-1.5 text-xl font-extrabold text-white shadow">{pkg.packagePrice}</span></p>
      </div>
    </section>
  );
}
