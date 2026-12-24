import { Check, Church, Landmark, MapPin, Mountain, Music, ShoppingBag, Utensils, Waves, type LucideIcon } from "lucide-react";

// Maddedeki anahtar kelimeye göre simge (ilk eşleşen kazanır)
const rules: [RegExp, LucideIcon][] = [
  [/yemek|yemeğ|kahvaltı|sofra|lezzet|tadım|balık/, Utensils],
  [/gece|müzik|horon|eğlence/, Music],
  [/çarşı|pazar|alışveriş/, ShoppingBag],
  [/cami|manastır|kilise|medrese|türbe|makam|külliye/, Church],
  [/müze|kale|sur|konak|köprü|minare|antik|ören|saray|anıt|göbeklitepe|harabe/, Landmark],
  [/göl|deniz|şelale|koy|plaj|tekne|nehir|boğaz/, Waves],
  [/dağ|yayla|vadi|kanyon|mağara|tepe|peri baca/, Mountain],
];

/** "Tur Öne Çıkanlar": her madde konusuna uygun simgeli kartta; "(ekstra)" olanlar rozetle ayrılır. */
export function HighlightList({ items, pin }: { items: string[]; pin?: boolean }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((h) => {
        const extra = /\(\s*ekstra\s*\)/i.test(h);
        const text = h.replace(/\s*\(\s*ekstra\s*\)\s*/i, " ").trim();
        const lower = text.toLocaleLowerCase("tr");
        const Icon = pin ? MapPin : rules.find(([re]) => re.test(lower))?.[1] ?? Check;
        return (
          <li key={h} className="group flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:border-navy/30 hover:shadow-md motion-reduce:hover:translate-y-0">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy transition-colors group-hover:bg-navy group-hover:text-white"><Icon className="size-5" aria-hidden /></span>
            <span className="min-w-0 flex-1 text-sm font-medium leading-snug text-slate-800">{text}</span>
            {extra && <span className="shrink-0 rounded-full bg-gold/15 px-2 py-0.5 text-[11px] font-bold text-navy">Ekstra</span>}
          </li>
        );
      })}
    </ul>
  );
}
