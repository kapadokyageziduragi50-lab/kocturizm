const items = [
  ["program", "Program"], ["one-cikanlar", "Öne Çıkanlar"], ["dahil", "Dahil / Hariç"], ["tarihler", "Tarihler"], ["sozlesme", "Sözleşme"], ["yorumlar", "Yorumlar"], ["sss", "SSS"],
];

export function SectionNav({ hide = [], extra }: { hide?: string[]; extra?: { id: string; label: string } }) {
  const list = extra ? items.flatMap((it) => (it[0] === "dahil" ? [it, [extra.id, extra.label]] : [it])) : items;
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
