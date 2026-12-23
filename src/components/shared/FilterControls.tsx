import { ChevronDown } from "lucide-react";

/** Sol filtre panellerinin açılır bölümü (turlar ve oteller). */
export function FilterSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-slate-100 py-3 last:border-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-base font-bold text-navy [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden /></summary>
      <div className="space-y-0.5 pt-1">{children}</div>
    </details>
  );
}

export function FilterCheck({ checked, onChange, label, count, name }: { checked: boolean; onChange: () => void; label: React.ReactNode; count?: number; name: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-slate-700 lg:min-h-9">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="size-4 rounded accent-navy" />
      <span className="inline-flex items-center gap-1.5">{label}{count !== undefined && <span className="text-slate-500">({count})</span>}</span>
    </label>
  );
}
