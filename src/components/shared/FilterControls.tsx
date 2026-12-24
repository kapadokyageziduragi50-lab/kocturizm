import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Sol filtre panellerinin açılır bölümü (turlar ve oteller). */
export function FilterSection({ title, children, icon: Icon }: { title: string; children: React.ReactNode; icon?: LucideIcon }) {
  // İkonlu (yeni) görünüm: turlar sayfasındaki kartlı bölümler
  if (Icon) return (
    <details open className="group rounded-2xl border border-slate-200/80 bg-white px-3 py-1 shadow-sm">
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2.5 text-sm font-extrabold text-navy [&::-webkit-details-marker]:hidden">
        <span className="inline-flex size-8 items-center justify-center rounded-xl bg-gold/15 text-gold"><Icon className="size-4" aria-hidden /></span>
        <span className="flex-1">{title}</span>
        <ChevronDown className="size-4 text-slate-400 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="space-y-1 pb-3 pt-1">{children}</div>
    </details>
  );
  return (
    <details open className="group border-b border-slate-100 py-3 last:border-0">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between text-base font-bold text-navy [&::-webkit-details-marker]:hidden">{title}<ChevronDown className="size-5 transition-transform group-open:rotate-180" aria-hidden /></summary>
      <div className="space-y-0.5 pt-1">{children}</div>
    </details>
  );
}

export function FilterCheck({ checked, onChange, label, count, name, pill }: { checked: boolean; onChange: () => void; label: React.ReactNode; count?: number; name: string; pill?: boolean }) {
  if (pill) return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-2.5 rounded-xl px-2.5 text-sm transition-colors lg:min-h-10", checked ? "bg-navy/[0.07] font-bold text-navy" : "text-slate-700 hover:bg-slate-50")}>
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="size-4 rounded accent-navy" />
      <span className="inline-flex flex-1 items-center gap-1.5">{label}</span>
      {count !== undefined && <span className={cn("min-w-6 rounded-full px-2 py-0.5 text-center text-[11px] font-bold", checked ? "bg-navy text-white" : "bg-slate-100 text-slate-500")}>{count}</span>}
    </label>
  );
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-slate-700 lg:min-h-9">
      <input type="checkbox" name={name} checked={checked} onChange={onChange} className="size-4 rounded accent-navy" />
      <span className="inline-flex items-center gap-1.5">{label}{count !== undefined && <span className="text-slate-500">({count})</span>}</span>
    </label>
  );
}
