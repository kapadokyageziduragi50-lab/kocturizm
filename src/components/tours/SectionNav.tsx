const items = [
  ["one-cikanlar", "Genel"], ["program", "Program"], ["dahil", "Dahil / Hariç"], ["tarihler", "Tarihler"], ["sozlesme", "Sözleşme"], ["yorumlar", "Yorumlar"], ["sss", "SSS"],
];

export function SectionNav({ hide = [], extra, highlightsLate }: { hide?: string[]; extra?: { id: string; label: string }; highlightsLate?: boolean }) {
  const base = highlightsLate ? [items[1], items[0], ...items.slice(2)] : items;
  const list = extra ? base.flatMap((it) => (it[0] === "dahil" ? [it, [extra.id, extra.label]] : [it])) : base;
  return (
    <nav aria-label="Sayfa bölümleri" className="sticky top-16 z-20 -mx-4 overflow-x-auto border-b bg-white/95 px-4 backdrop-blur sm:top-[112px]">
      <ul className="flex gap-1 whitespace-nowrap">
        {list.filter(([id]) => !hide.includes(id)).map(([id, label]) => (
          <li key={id}><a href={`#${id}`} className="inline-flex min-h-11 items-center px-4 text-sm font-semibold text-slate-600 hover:text-navy">{label}</a></li>
        ))}
      </ul>
    </nav>
  );
}
