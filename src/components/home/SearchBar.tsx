"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Bus, CalendarDays, Compass, Globe2, MapPin, Minus, Mountain, Plus, Search, ShieldCheck, Users } from "lucide-react";
import { categories } from "@/data/tours";
import { formatDate } from "@/lib/format";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

/* Türkiye'deki acenta sitelerinde yaygın düzen: üstte sekmeler (tur türü), altta beyaz kart içinde
   çerçeveli alanlar (etiket alanın içinde üstte) ve sağda büyük turuncu arama düğmesi. */
const TABS = [
  { id: "", label: "Tüm Turlar", short: "Tümü", icon: Compass },
  { id: "yurtici", label: "Yurt İçi Turlar", short: "Yurt İçi", icon: Mountain },
  { id: "yurtdisi", label: "Yurt Dışı Turlar", short: "Yurt Dışı", icon: Globe2 },
  { id: "kiralama", label: "Otobüs Kiralama", short: "Kiralama", icon: Bus },
] as const;
type TabId = (typeof TABS)[number]["id"];

const box = "relative flex h-16 min-w-0 items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 text-left transition hover:border-navy/40 focus-within:border-navy focus-within:ring-2 focus-within:ring-navy/15";
const labelCls = "block text-xs font-medium text-slate-500";
const valueCls = "block h-6 w-full truncate bg-transparent text-[15px] font-semibold leading-6 text-navy outline-none placeholder:font-normal placeholder:text-slate-400";
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function SearchBar({ className, defaults, destinations = [] }: { className?: string; destinations?: string[]; defaults?: { q?: string; tarih?: string; kisi?: string } }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("");
  const [q, setQ] = useState(defaults?.q ?? "");
  const [date, setDate] = useState(defaults?.tarih ?? "");
  const [people, setPeople] = useState(Math.min(10, Math.max(1, Number(defaults?.kisi) || 2)));
  const suggestions = useMemo(() => [...new Set([...categories.map((c) => c.name.replace(" Turları", "")), ...destinations.flatMap((d) => d.split(" – "))])].sort((a, b) => a.localeCompare(b, "tr")), [destinations]);
  const rental = tab === "kiralama";

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (tab) p.set("grup", tab);
    if (q.trim()) p.set("q", q.trim());
    if (!rental) {
      if (date) p.set("tarih", date);
      p.set("kisi", String(people));
    }
    router.push(`/turlar?${p.toString()}`);
  }

  return (
    <div className={cn("text-left", className)}>
      <div role="tablist" aria-label="Arama türü" className="grid grid-cols-4 gap-1 sm:flex">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
              className={cn("flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-t-xl px-1 text-xs font-semibold transition sm:min-h-11 sm:flex-row sm:gap-1.5 sm:px-4 sm:text-sm",
                on ? "bg-white text-navy" : "bg-navy/60 text-white/90 backdrop-blur-sm hover:bg-navy/80")}>
              <t.icon className={cn("size-4", on && "text-action")} aria-hidden />
              <span className="sm:hidden">{t.short}</span><span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={submit} aria-label="Tur arama" className={cn("grid gap-2.5 rounded-2xl rounded-tl-none bg-white p-3 shadow-2xl ring-1 ring-black/5 sm:p-4",
        rental ? "md:grid-cols-[1fr_auto]" : "md:grid-cols-[1.5fr_1fr_1fr_auto]")}>
        <label className={box}>
          <MapPin className="size-5 shrink-0 text-navy" aria-hidden />
          <span className="min-w-0 flex-1"><span className={labelCls}>{rental ? "Nereye / hangi araç?" : "Nereye gitmek istersiniz?"}</span>
          <input value={q} onChange={(e) => setQ(e.target.value)} list="nereye-onerileri" placeholder={rental ? "Otobüs, midibüs, minibüs..." : "Şehir, bölge veya tur adı"} autoComplete="off" className={valueCls} /></span>
          <datalist id="nereye-onerileri">{suggestions.map((s) => <option key={s} value={s} />)}</datalist>
        </label>

        {!rental && (
          <>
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
          </>
        )}

        <button type="submit" className={cn(actionButton, "h-16 rounded-xl text-base md:px-8")}><Search className="size-5" aria-hidden /> {rental ? "Araç Ara" : "Tur Ara"}</button>

        <p className={cn("flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500", rental ? "md:col-span-2" : "md:col-span-4")}>
          <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5 text-emerald-600" aria-hidden /> TÜRSAB güvencesi</span>
          <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5 text-emerald-600" aria-hidden /> Güvenli ödeme</span>
          <span className="inline-flex items-center gap-1"><ShieldCheck className="size-3.5 text-emerald-600" aria-hidden /> Niğde çıkışlı turlar</span>
        </p>
      </form>
    </div>
  );
}
