"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CalendarDays, Globe2, MapPin, MapPinned, Minus, Plus, Search, Users } from "lucide-react";
import { categories } from "@/data/tours";
import { formatDate } from "@/lib/format";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

/* Acenta sitelerindeki yaygın düzen: üstte kalkış şehri sekmeleri, altta beyaz kart içinde
   çerçeveli alanlar ve sağda büyük turuncu arama düğmesi. */
const TABS = [
  { id: "nigde", param: ["sehir", "Niğde"], label: "Niğde Kalkışlı Turlar", short: "Niğde", icon: MapPinned },
  { id: "nevsehir", param: ["sehir", "Nevşehir"], label: "Nevşehir Çıkışlı Turlar", short: "Nevşehir", icon: MapPinned },
  { id: "kayseri", param: ["sehir", "Kayseri"], label: "Kayseri Çıkışlı Turlar", short: "Kayseri", icon: MapPinned },
  { id: "yurtdisi", param: ["grup", "yurtdisi"], label: "Yurt Dışı Turlar", short: "Yurt Dışı", icon: Globe2 },
] as const;
type TabId = (typeof TABS)[number]["id"];

const box = "relative flex h-16 min-w-0 items-center gap-3 rounded-2xl bg-white px-4 text-left shadow-sm ring-1 ring-black/5 transition hover:ring-navy/25 focus-within:ring-2 focus-within:ring-navy/40";
const labelCls = "block text-xs font-medium text-slate-500";
const valueCls = "block h-6 w-full truncate bg-transparent text-[15px] font-semibold leading-6 text-navy outline-none placeholder:font-normal placeholder:text-slate-400";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function SearchBar({ className, defaults, destinations = [] }: { className?: string; destinations?: string[]; defaults?: { q?: string; tarih?: string; kisi?: string } }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("nigde");
  const [q, setQ] = useState(defaults?.q ?? "");
  const [date, setDate] = useState(defaults?.tarih ?? "");
  const [people, setPeople] = useState(Math.min(10, Math.max(1, Number(defaults?.kisi) || 2)));
  const suggestions = useMemo(() => [...new Set([...categories.map((c) => c.name.replace(" Turları", "")), ...destinations.flatMap((d) => d.split(" – "))])].sort((a, b) => a.localeCompare(b, "tr")), [destinations]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    const [k, v] = TABS.find((t) => t.id === tab)!.param;
    p.set(k, v);
    if (q.trim()) p.set("q", q.trim());
    if (date) p.set("tarih", date);
    p.set("kisi", String(people));
    router.push(`/turlar?${p.toString()}`);
  }

  return (
    <div className={cn("rounded-3xl bg-white/20 px-3 pb-3 text-left shadow-2xl ring-1 ring-white/40 backdrop-blur-2xl backdrop-saturate-150 sm:px-5 sm:pb-5", className)}>
      {/* Üstte ortalı yarı saydam mavi çentik: yanlardaki içbükey kıvrımlar kutuya yumuşakça bağlanır */}
      <div className="relative mx-auto mb-3 w-full rounded-b-3xl bg-[rgba(11,42,91,0.6)] px-1.5 py-1.5 sm:mb-4 sm:w-fit sm:rounded-b-[28px] sm:px-3 sm:py-2">
        <span aria-hidden className="absolute -left-7 top-0 hidden size-7 bg-[radial-gradient(circle_at_0_100%,transparent_27px,rgba(11,42,91,0.6)_28px)] sm:block" />
        <span aria-hidden className="absolute -right-7 top-0 hidden size-7 bg-[radial-gradient(circle_at_100%_100%,transparent_27px,rgba(11,42,91,0.6)_28px)] sm:block" />
      <div role="tablist" aria-label="Tur türü" className="grid grid-cols-4 gap-1 sm:flex sm:gap-1">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
              className={cn("flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-xs font-semibold transition sm:min-h-11 sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-4 sm:text-sm",
                on ? "bg-white/25 text-white shadow-md ring-1 ring-inset ring-white/50 backdrop-blur-md" : "text-white/90 hover:bg-white/10")}>
              <t.icon className="size-4" aria-hidden />
              <span className="sm:hidden">{t.short}</span><span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>
      </div>

      <form onSubmit={submit} aria-label="Tur arama" className={cn("grid gap-2.5",
        "md:grid-cols-[1.5fr_1fr_1fr_auto]")}>
        <label className={box}>
          <MapPin className="size-5 shrink-0 text-navy" aria-hidden />
          <span className="min-w-0 flex-1"><span className={labelCls}>Nereye gitmek istersiniz?</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} list="nereye-onerileri" placeholder="Şehir, bölge veya tur adı" autoComplete="off" className={valueCls} /></span>
          <datalist id="nereye-onerileri">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
        </label>

                    <label className={cn(box, "cursor-pointer")}>
              <CalendarDays className="size-5 shrink-0 text-navy" aria-hidden />
              <span className="min-w-0 flex-1"><span className={labelCls}>Gidiş tarihi</span>
                <span className={cn(valueCls, !date && "font-normal text-slate-400")} aria-hidden>{date ? formatDate(date) : "Tarih seçin"}</span>
              </span>
              {/* Yerel tarih seçici görünmez; tıklanınca takvim açılır, seçilen tarih okunur biçimde yazılır */}
              <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} onClick={(e) => e.currentTarget.showPicker?.()} aria-label="Gidiş tarihi" className="absolute inset-0 cursor-pointer opacity-0" />
            </label>

            <div className={box}>
              <Users className="size-5 shrink-0 text-navy" aria-hidden />
              <span className="min-w-0 flex-1 whitespace-nowrap"><span className={labelCls}>Kişi sayısı</span>
                <span className="block text-[15px] font-semibold leading-6 text-navy" aria-live="polite">{people} Kişi</span></span>
              <span className="flex shrink-0 items-center gap-1.5">
                <button type="button" aria-label="Kişi sayısını azalt" disabled={people <= 1} onClick={() => setPeople((n) => n - 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-lg border border-slate-200 text-navy hover:bg-slate-100 disabled:opacity-40 md:size-7"><Minus className="size-4" /></button>
                <button type="button" aria-label="Kişi sayısını artır" disabled={people >= 10} onClick={() => setPeople((n) => n + 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-lg border border-slate-200 text-navy hover:bg-slate-100 disabled:opacity-40 md:size-7"><Plus className="size-4" /></button>
              </span>
            </div>

        <button type="submit" className={cn(actionButton, "h-16 rounded-2xl bg-gradient-to-r from-[#ff5400] to-[#ff5a00] text-base hover:brightness-110 md:px-8")}><Search className="size-5" aria-hidden /> Tur Ara</button>
      </form>
    </div>
  );
}
