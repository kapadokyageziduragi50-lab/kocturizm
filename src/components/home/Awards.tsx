import Image from "next/image";
import { Trophy } from "lucide-react";
import { awards } from "@/data/awards";

/** "Niğkoç Travel Ödüllerimiz": küçük, tek şeritli bölüm. Solda başlık, yanda ödüller küçük rozet olarak. Ödül yoksa bölüm gösterilmez. */
export function Awards() {
  if (awards.length === 0) return null;
  return (
    <section aria-labelledby="oduller" className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-gradient-to-r from-amber-50/70 via-white to-white p-3 shadow-sm sm:flex-row sm:items-center sm:gap-5 sm:px-5">
      <div className="flex items-center gap-2.5 sm:w-44 sm:shrink-0">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-amber-100 ring-1 ring-amber-300"><Trophy className="size-4.5 text-amber-600" aria-hidden /></span>
        <h2 id="oduller" className="text-sm font-extrabold leading-tight text-navy">Niğkoç Travel<br />Ödüllerimiz</h2>
      </div>
      <ul className="grid flex-1 grid-cols-1 gap-2 sm:grid-cols-3">
        {awards.map((a) => (
          <li key={`${a.title}-${a.year ?? ""}`} className="flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-1.5 ring-1 ring-slate-200">
            {a.image && <div className="relative size-12 shrink-0"><Image src={a.image} alt={`${a.title}${a.year ? ` (${a.year})` : ""}`} fill sizes="48px" className="object-contain" /></div>}
            <div className="min-w-0">
              {a.year && <span className="block text-xs font-black tracking-wide text-amber-600">{a.year}</span>}
              <p className="text-[11px] font-semibold leading-snug text-navy">{a.title}</p>
              {a.org && <p className="text-[10px] text-slate-500">{a.org}</p>}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
