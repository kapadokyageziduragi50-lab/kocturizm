"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarDays, MapPin, Minus, Plus, Search, Users } from "lucide-react";
import { categories } from "@/data/tours";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

const field = "flex flex-1 items-center gap-3 rounded-2xl px-4 py-2 text-left focus-within:bg-slate-50 focus-within:ring-2 focus-within:ring-navy/20 md:rounded-full";
const labelCls = "block text-sm font-bold text-navy";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function SearchBar({ className, defaults, destinations = [] }: { className?: string; destinations?: string[]; defaults?: { q?: string; tarih?: string; kisi?: string } }) {
  const router = useRouter();
  const [q, setQ] = useState(defaults?.q ?? "");
  const [date, setDate] = useState(defaults?.tarih ?? "");
  const [people, setPeople] = useState(Math.min(10, Math.max(1, Number(defaults?.kisi) || 2)));
  const suggestions = useMemo(() => [...new Set([...categories.map((c) => c.name.replace(" Turları", "")), ...destinations.flatMap((d) => d.split(" – "))])].sort((a, b) => a.localeCompare(b, "tr")), [destinations]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (date) p.set("tarih", date);
    p.set("kisi", String(people));
    router.push(`/turlar?${p.toString()}`);
  }

  return (
    <form onSubmit={submit} aria-label="Tur arama" className={cn("flex flex-col gap-1 rounded-3xl bg-white p-3 shadow-xl ring-1 ring-black/5 md:flex-row md:items-center md:rounded-full md:p-2.5 md:pl-4", className)}>
      <label className={cn(field, "md:flex-[1.3]")}>
        <MapPin className="size-6 shrink-0 text-navy" aria-hidden />
        <span className="min-w-0 flex-1"><span className={labelCls}>Nereye Gitmek İstersiniz?</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} list="nereye-onerileri" placeholder="Örn. Kapadokya, Antalya..." autoComplete="off" className="h-6 w-full bg-transparent text-sm text-slate-600 outline-none placeholder:text-slate-400" /></span>
        <datalist id="nereye-onerileri">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
      </label>
      <span className="hidden h-10 w-px bg-slate-200 md:block" aria-hidden />
      <label className={field}>
        <CalendarDays className="size-6 shrink-0 text-navy" aria-hidden />
        <span className="min-w-0 flex-1"><span className={labelCls}>Gidiş Tarihi</span>
        <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} className="h-6 w-full bg-transparent text-sm text-slate-600 outline-none" /></span>
      </label>
      <span className="hidden h-10 w-px bg-slate-200 md:block" aria-hidden />
      <div className={cn(field, "md:max-w-[230px]")}>
        <Users className="size-6 shrink-0 text-navy" aria-hidden />
        <span className="min-w-0 flex-1"><span className={labelCls}>Kişi Sayısı</span>
        <span className="flex h-9 items-center gap-2">
          <button type="button" aria-label="Kişi sayısını azalt" disabled={people <= 1} onClick={() => setPeople((n) => n - 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-slate-100 text-navy active:bg-slate-200 disabled:opacity-40 md:size-8"><Minus className="size-4" /></button>
          <span className="min-w-14 text-center text-sm text-slate-600" aria-live="polite">{people} Kişi</span>
          <button type="button" aria-label="Kişi sayısını artır" disabled={people >= 10} onClick={() => setPeople((n) => n + 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-slate-100 text-navy active:bg-slate-200 disabled:opacity-40 md:size-8"><Plus className="size-4" /></button>
        </span></span>
      </div>
      <button type="submit" className={cn(actionButton, "h-auto min-h-12 rounded-2xl md:rounded-full md:px-8")}><Search className="size-4" aria-hidden /> Tur Ara</button>
    </form>
  );
}
