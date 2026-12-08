"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { sendMessage } from "@/lib/actions";
import { CheckCircle2 } from "lucide-react";
import { actionButton } from "@/components/shared/styles";
import { Honeypot, useAntiSpam } from "@/components/shared/Honeypot";

const input = "h-11 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-action focus:ring-4 focus:ring-action/15";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const spam = useAntiSpam();
  if (sent) return (
    <div role="status" className="rounded-2xl border bg-white p-8 text-center"><CheckCircle2 className="mx-auto mb-3 size-12 text-emerald-600" aria-hidden /><p className="font-bold text-navy">Mesajınız alındı</p><p className="mt-1 text-sm text-slate-600">En kısa sürede size dönüş yapacağız.</p></div>
  );
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      setError("");
      start(async () => {
        const r = await sendMessage({ name: String(f.get("name")), phone: String(f.get("phone")), email: String(f.get("email")), body: String(f.get("body")), hp: String(f.get("website") ?? ""), ms: spam.elapsed() });
        if (r.ok) setSent(true); else setError(r.error);
      });
    }} className="relative space-y-3 rounded-2xl border bg-white p-6 shadow-sm"><Honeypot />
      <div><label htmlFor="c-ad" className="mb-1 block text-xs font-bold text-slate-500">Ad Soyad</label><input id="c-ad" name="name" required autoComplete="name" className={input} /></div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label htmlFor="c-tel" className="mb-1 block text-xs font-bold text-slate-500">Telefon</label><input id="c-tel" name="phone" type="tel" required autoComplete="tel" className={input} /></div>
        <div><label htmlFor="c-mail" className="mb-1 block text-xs font-bold text-slate-500">E-posta</label><input id="c-mail" name="email" type="email" required autoComplete="email" className={input} /></div>
      </div>
      <div><label htmlFor="c-msg" className="mb-1 block text-xs font-bold text-slate-500">Mesajınız</label><textarea id="c-msg" name="body" required rows={5} className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-action focus:ring-4 focus:ring-action/15" /></div>
      <label className="flex items-start gap-2 text-xs text-slate-600"><input type="checkbox" required className="mt-0.5 size-4 accent-[#0b2a5b]" /><span><Link href="/bilgilendirme/kvkk-aydinlatma-metni" className="font-bold underline">KVKK Aydınlatma Metni</Link>&apos;ni okudum.</span></label>
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
      <button type="submit" disabled={pending} className={`${actionButton} w-full`}>{pending ? "Gönderiliyor…" : "Gönder"}</button>
    </form>
  );
}
