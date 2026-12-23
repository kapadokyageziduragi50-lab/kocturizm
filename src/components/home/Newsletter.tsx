"use client";

import { CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import { useState, useTransition } from "react";
import { subscribe } from "@/lib/actions";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";
import { Honeypot, useAntiSpam } from "@/components/shared/Honeypot";

export function Newsletter() {
  const [ok, setOk] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const spam = useAntiSpam();
  return (
    <section aria-labelledby="bulten" className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy to-navy-light p-5 text-white shadow-lg sm:px-10 sm:py-6">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-20 -top-24 size-72 rounded-full bg-sky-400/10 blur-2xl" />
        <div className="absolute -right-20 -top-28 size-80 rounded-full border border-white/10" />
        <div className="absolute -right-8 -top-16 size-56 rounded-full border border-white/10" />
        <div className="absolute -bottom-28 left-[38%] size-72 rounded-full bg-white/[0.04]" />
        <div className="absolute -bottom-10 -right-10 size-40 rotate-12 rounded-3xl bg-white/[0.05]" />
        <svg className="absolute inset-0 size-full text-white/15" preserveAspectRatio="none" viewBox="0 0 1000 200" fill="none">
          <path d="M-20 38 C 200 2, 420 46, 650 18 S 900 -8, 1020 22" stroke="currentColor" strokeWidth="2" strokeDasharray="7 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="relative mx-auto grid max-w-5xl items-center gap-5 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div className="flex items-start gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20"><Mail className="size-6" aria-hidden /></span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-sky-300">Niğkoç Bülten</p>
            <h2 id="bulten" className="mt-0.5 text-balance text-xl font-extrabold leading-tight sm:text-2xl">Fırsatlardan ilk siz haberdar olun</h2>
            <p className="mt-1 text-sm text-white/80">Kampanyalar ve yeni turlar e-postanıza gelsin.</p>
          </div>
        </div>
        <div>
          {ok ? (
            <p role="status" className="flex items-center gap-2 rounded-2xl bg-white/10 p-4 font-bold ring-1 ring-white/20"><CheckCircle2 className="size-6 shrink-0 text-emerald-300" aria-hidden />Teşekkürler, kaydınız alındı.</p>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const email = String(fd.get("email")), hp = String(fd.get("website") ?? ""), ms = spam.elapsed(); setError(""); start(async () => { const r = await subscribe(email, hp, ms); if (r.ok) setOk(true); else setError(r.error); }); }} className="relative">
              <Honeypot />
              <div className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row sm:rounded-full">
                <label htmlFor="bulten-eposta" className="sr-only">E-posta</label>
                <input id="bulten-eposta" name="email" type="email" required autoComplete="email" placeholder="E-posta adresiniz" className="h-11 flex-1 rounded-xl bg-transparent px-4 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-navy/30 sm:rounded-full sm:px-5" />
                <button type="submit" disabled={pending} className={cn(actionButton, "h-11 px-7 sm:rounded-full")}>{pending ? "…" : "Haber Al!"}</button>
              </div>
              {error && <p role="alert" className="mt-2 text-sm text-rose-200">{error}</p>}
              <p className="mt-2 flex items-center gap-1.5 text-xs text-white/70"><ShieldCheck className="size-4 shrink-0" aria-hidden />İstediğiniz zaman abonelikten çıkabilirsiniz.</p>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
