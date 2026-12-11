import Image from "next/image";
import { Trophy } from "lucide-react";
import { awards } from "@/data/awards";

/** "Niğkoç Travel Ödüllerimiz": ödüller tek kart içinde eşit sütunlarda yan yana, aralarında ince ayırıcı çizgi. Ödül yoksa bölüm gösterilmez. */
export function Awards() {
  if (awards.length === 0) return null;
  return (
    <section aria-labelledby="oduller" className="rounded-3xl border border-slate-200 bg-white px-4 py-8 shadow-sm sm:px-8">
      <div className="mb-6 flex flex-col items-center gap-2 text-center">
        <span className="inline-flex size-11 items-center justify-center rounded-full bg-amber-50 ring-1 ring-amber-200"><Trophy className="size-6 text-amber-500" aria-hidden /></span>
        <h2 id="oduller" className="text-2xl font-extrabold text-navy">Niğkoç Travel Ödüllerimiz</h2>
        <span className="h-0.5 w-12 rounded-full bg-amber-400" aria-hidden />
      </div>
      <ul className="grid grid-cols-3 divide-x divide-slate-200">
        {awards.map((a) => (
          <li key={`${a.title}-${a.year ?? ""}`} className="flex flex-col items-center gap-1.5 px-1.5 py-1 text-center sm:gap-2 sm:px-4">
            {a.image && <div className="relative size-24 sm:size-40 lg:size-52"><Image src={a.image} alt={`${a.title}${a.year ? ` (${a.year})` : ""}`} fill sizes="208px" className="object-contain" /></div>}
            {a.year && <span className="text-base font-black tracking-wide text-amber-600 sm:text-lg">{a.year}</span>}
            <p className="max-w-[16rem] text-[11px] font-bold leading-snug text-navy sm:text-sm">{a.title}</p>
            {a.org && <p className="text-xs text-slate-500">{a.org}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
