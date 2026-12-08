import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export const th = "p-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500";

export function PageTitle({ title, sub, actions }: { title: string; sub?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold text-navy">{title}</h1>{sub && <p className="text-sm text-slate-600">{sub}</p>}</div>
      {actions}
    </div>
  );
}

export function Stat({ label, value, hint, tone = "navy" }: { label: string; value: ReactNode; hint?: string; tone?: "navy" | "emerald" | "amber" | "sky" }) {
  const bar = { navy: "bg-navy", emerald: "bg-emerald-500", amber: "bg-amber-500", sky: "bg-sky-500" }[tone];
  return (
    <div className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <span className={cn("absolute inset-y-0 left-0 w-1.5", bar)} aria-hidden />
      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-extrabold text-navy">{value}</p>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );
}

export function Card({ title, children, className }: { title?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl bg-white shadow-sm ring-1 ring-black/5", className)}>
      {title && <h2 className="border-b px-5 py-4 font-bold text-navy">{title}</h2>}
      {children}
    </section>
  );
}

const statusStyle: Record<string, string> = {
  beklemede: "bg-amber-100 text-amber-800", onaylandi: "bg-emerald-100 text-emerald-800", iptal: "bg-rose-100 text-rose-800",
  bekliyor: "bg-slate-100 text-slate-700", odendi: "bg-emerald-100 text-emerald-800", iade: "bg-sky-100 text-sky-800",
};
const statusText: Record<string, string> = { beklemede: "Beklemede", onaylandi: "Onaylandı", iptal: "İptal", bekliyor: "Ödeme bekliyor", odendi: "Ödendi", iade: "İade edildi" };
export function StatusPill({ value }: { value: string }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold", statusStyle[value])}>{statusText[value] ?? value}</span>;
}
