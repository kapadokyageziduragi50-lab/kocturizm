"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CalendarDays, CheckCircle2, FileText } from "lucide-react";
import { sendGroupRequest } from "@/lib/actions";
import { actionButton } from "@/components/shared/styles";
import { Honeypot, useAntiSpam } from "@/components/shared/Honeypot";

const field = "h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none placeholder:text-slate-400 focus:border-navy focus:ring-4 focus:ring-navy/10";
const label = "mb-1.5 block text-sm font-semibold text-navy";
const types = ["Yurt içi tur", "Yurt dışı tur", "Günübirlik tur", "Okul turu", "Otobüs / minibüs kiralama", "Uçak bileti", "Diğer"];
const sizes = ["10-20 kişi", "21-30 kişi", "31-45 kişi", "46-100 kişi", "100 kişiden fazla"];
const Req = () => <span className="text-rose-600" aria-hidden> *</span>;

export function GroupQuoteForm({ defaultType = "" }: { defaultType?: string }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const spam = useAntiSpam();
  const today = new Date().toISOString().slice(0, 10);
  if (sent) return (
    <div role="status" className="rounded-3xl border bg-white p-10 text-center shadow-sm">
      <CheckCircle2 className="mx-auto mb-3 size-14 text-emerald-600" aria-hidden />
      <p className="text-xl font-extrabold text-navy">Talebiniz alındı</p>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">Ekibimiz bilgilerinizi inceleyip size en kısa sürede telefon veya e-posta ile dönüş yapacaktır.</p>
    </div>
  );
  return (
    <form id="talep" onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      const g = (k: string) => String(f.get(k) ?? "");
      setError("");
      start(async () => {
        const r = await sendGroupRequest({ name: g("name"), phone: g("phone"), email: g("email"), type: g("type"), destination: g("destination"), from: g("from"), to: g("to"), size: g("size"), notes: g("notes"), hp: g("website"), ms: spam.elapsed() });
        if (r.ok) setSent(true); else setError(r.error);
      });
    }} className="relative scroll-mt-36 rounded-3xl border bg-white p-6 shadow-sm sm:p-8"><Honeypot />
      <div className="mb-6 flex items-center gap-4 border-b pb-5">
        <span className="inline-flex size-12 items-center justify-center rounded-xl bg-navy/5 text-navy"><FileText className="size-6" aria-hidden /></span>
        <div><h2 className="text-lg font-extrabold text-navy">Talep Bilgileriniz</h2><p className="text-xs text-slate-500">Yıldızlı alanların doldurulması zorunludur.</p></div>
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div><label htmlFor="g-ad" className={label}>Ad Soyad<Req /></label><input id="g-ad" name="name" required autoComplete="name" placeholder="Adınız ve soyadınız" className={field} /></div>
        <div><label htmlFor="g-tel" className={label}>Telefon<Req /></label><input id="g-tel" name="phone" type="tel" required autoComplete="tel" placeholder="05XX XXX XX XX" className={field} /></div>
        <div><label htmlFor="g-mail" className={label}>E-posta<Req /></label><input id="g-mail" name="email" type="email" required autoComplete="email" placeholder="ornek@eposta.com" className={field} /></div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_1.4fr]">
        <div><label htmlFor="g-tur" className={label}>Tur Türü<Req /></label>
          <select id="g-tur" name="type" required defaultValue={types.includes(defaultType) ? defaultType : ""} className={field}><option value="" disabled>Seçiniz</option>{types.map((t) => <option key={t}>{t}</option>)}</select></div>
        <div><label htmlFor="g-dest" className={label}>Ana Destinasyon</label><input id="g-dest" name="destination" placeholder="Gitmek istediğiniz şehir veya bölge" className={field} /></div>
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-[1.4fr_1fr]">
        <fieldset>
          <legend className={label}><CalendarDays className="mr-1.5 inline size-4 text-navy" aria-hidden />Tarih Aralığı</legend>
          <div className="grid grid-cols-2 gap-3">
            <div><label htmlFor="g-from" className="sr-only">Gidiş tarihi</label><input id="g-from" name="from" type="date" min={today} className={field} /></div>
            <div><label htmlFor="g-to" className="sr-only">Dönüş tarihi</label><input id="g-to" name="to" type="date" min={today} className={field} /></div>
          </div>
          <p className="mt-1.5 text-xs text-slate-500">Tarihleriniz henüz belli değilse boş bırakabilirsiniz.</p>
        </fieldset>
        <div><label htmlFor="g-kisi" className={label}>Kişi Sayısı</label>
          <select id="g-kisi" name="size" defaultValue="" className={field}><option value="">Seçiniz</option>{sizes.map((t) => <option key={t}>{t}</option>)}</select></div>
      </div>
      <div className="mt-5"><label htmlFor="g-not" className={label}>İletmek İstediğiniz Notlar</label>
        <textarea id="g-not" name="notes" rows={5} maxLength={1500} placeholder="Planladığınız rota, seyahat tarihi, özel ihtiyaçlar veya diğer talepleriniz…" className="w-full rounded-xl border border-slate-300 bg-white p-4 text-sm outline-none placeholder:text-slate-400 focus:border-navy focus:ring-4 focus:ring-navy/10" /></div>
      <label className="mt-5 flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" required className="mt-0.5 size-4 accent-[#0b2a5b]" /><span><Link href="/bilgilendirme/kvkk-aydinlatma-metni" className="font-bold underline">KVKK Aydınlatma Metni</Link>&apos;ni okudum, kişisel verilerimin talebimin değerlendirilmesi amacıyla işlenmesini kabul ediyorum.</span></label>
      {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
      <button type="submit" disabled={pending} className={`${actionButton} mt-5 w-full sm:w-auto sm:px-10`}>{pending ? "Gönderiliyor…" : "Teklif İste"}</button>
    </form>
  );
}
