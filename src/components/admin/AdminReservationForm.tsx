"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { createAdminReservation } from "@/lib/admin-ops";
import { formatDate } from "@/lib/format";

export interface FormTour { slug: string; title: string; departures: string[]; boarding: string[]; foreign: boolean; maxPeople: number }
interface P { name: string; idType: "tc" | "pasaport"; idNo: string }
const field = "h-11 w-full rounded-lg border px-3 text-sm";
const label = "block text-sm font-medium text-slate-700";

export function AdminReservationForm({ tours }: { tours: FormTour[] }) {
  const [slug, setSlug] = useState(tours[0]?.slug ?? "");
  const tour = tours.find((t) => t.slug === slug) ?? tours[0];
  const [date, setDate] = useState(tour?.departures[0] ?? "");
  const [adults, setAdults] = useState(1), [children, setChildren] = useState(0);
  const [currency, setCurrency] = useState("TRY");
  const [pax, setPax] = useState<P[]>([{ name: "", idType: "tc", idNo: "" }]);
  const [phone, setPhone] = useState(""), [email, setEmail] = useState(""), [boarding, setBoarding] = useState("");
  const [paid, setPaid] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const people = adults + children;
  const list = Array.from({ length: people }, (_, i) => pax[i] ?? { name: "", idType: tour?.foreign ? "pasaport" : "tc", idNo: "" } as P);
  const setP = (i: number, v: Partial<P>) => setPax(list.map((p, j) => (j === i ? { ...p, ...v } : p)));

  function pickTour(s: string) {
    setSlug(s);
    const t = tours.find((x) => x.slug === s);
    setDate(t?.departures[0] ?? ""); setBoarding(""); setCurrency("TRY");
    setPax((p) => p.map((x) => ({ ...x, idType: t?.foreign ? "pasaport" : x.idType })));
  }
  function submit(e: React.FormEvent) {
    e.preventDefault(); setError(null);
    start(async () => {
      const r = await createAdminReservation({ slug, date, adults, children, currency, mode: "havale", passengers: list.map((p) => ({ ...p, idType: tour?.foreign ? "pasaport" : p.idType })), phone, email, boarding, acceptedContract: true, acceptedKvkk: true }, paid);
      if (r.ok) setDone(r.code); else setError(r.error);
    });
  }
  if (done) return (
    <div role="status" className="rounded-2xl bg-emerald-50 p-6 text-emerald-900">
      <p className="text-lg font-bold">Rezervasyon oluşturuldu: {done}</p>
      <div className="mt-3 flex gap-3 text-sm font-semibold"><Link href={`/yonetim/rezervasyonlar/${done}`} className="underline">Detaya git</Link><Link href="/yonetim/rezervasyonlar/yeni" onClick={() => location.reload()} className="underline">Yeni rezervasyon</Link></div>
    </div>
  );
  if (!tour) return <p>Satışta tur yok.</p>;
  return (
    <form onSubmit={submit} className="space-y-5 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>Tur<select value={slug} onChange={(e) => pickTour(e.target.value)} className={field}>{tours.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}</select></label>
        <label className={label}>Hareket tarihi<select value={date} onChange={(e) => setDate(e.target.value)} className={field}>{tour.departures.map((d) => <option key={d} value={d}>{formatDate(d)}</option>)}</select></label>
        <label className={label}>Yetişkin<input type="number" min={1} max={10} value={adults} onChange={(e) => setAdults(Math.max(1, Math.min(10, Number(e.target.value) || 1)))} className={field} /></label>
        <label className={label}>Çocuk<input type="number" min={0} max={9} value={children} onChange={(e) => setChildren(Math.max(0, Math.min(9, Number(e.target.value) || 0)))} className={field} /></label>
        {tour.foreign && <label className={label}>Para birimi<select value={currency} onChange={(e) => setCurrency(e.target.value)} className={field}><option value="TRY">TL</option><option value="EUR">EUR</option><option value="USD">USD</option></select></label>}
        <label className={label}>Biniş noktası<select required value={boarding} onChange={(e) => setBoarding(e.target.value)} className={field}><option value="">Seçin</option>{tour.boarding.map((b) => <option key={b}>{b}</option>)}</select></label>
        <label className={label}>Cep telefonu<input required inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xx xxx xx xx" className={field} /></label>
        <label className={label}>E-posta (isteğe bağlı)<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} /></label>
      </div>
      <fieldset className="space-y-3"><legend className="font-bold text-navy">Yolcular</legend>
        {list.map((p, i) => (
          <div key={i} className="grid gap-2 sm:grid-cols-[1fr_9rem_1fr]">
            <label className={label}>{i + 1}. yolcu ad soyad<input required value={p.name} onChange={(e) => setP(i, { name: e.target.value })} className={field} /></label>
            <label className={label}>Kimlik türü<select value={tour.foreign ? "pasaport" : p.idType} disabled={tour.foreign} onChange={(e) => setP(i, { idType: e.target.value as P["idType"] })} className={field}><option value="tc">T.C. Kimlik</option><option value="pasaport">Pasaport</option></select></label>
            <label className={label}>Kimlik / pasaport no<input required value={p.idNo} onChange={(e) => setP(i, { idNo: e.target.value })} autoComplete="off" className={field} /></label>
          </div>
        ))}
      </fieldset>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={paid} onChange={(e) => setPaid(e.target.checked)} className="size-4" /> Ödeme alındı (kasadan/havale ile) — rezervasyonu onaylı ve ödendi olarak işaretle</label>
      <p className="text-xs text-slate-500">Müşterinin sözleşme ve KVKK onayı yöneticiye ait kayıt olarak işlenir; müşteriye rezervasyon kodu iletilmelidir.</p>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-800">{error}</p>}
      <button disabled={pending} className="h-11 rounded-xl bg-navy px-6 font-semibold text-white disabled:opacity-60">{pending ? "Kaydediliyor…" : "Rezervasyonu oluştur"}</button>
    </form>
  );
}
