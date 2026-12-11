"use client";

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
    <section aria-labelledby="bulten" className="rounded-3xl bg-navy p-6 text-white sm:p-10">
      <div className="mx-auto flex max-w-4xl flex-col items-start gap-5 md:flex-row md:items-center md:justify-between">
        <div><h2 id="bulten" className="text-2xl font-extrabold">Fırsatlardan ilk siz haberdar olun</h2><p className="text-sm text-white/80">Kampanya ve yeni turlar e-postanıza gelsin.</p></div>
        {ok ? <p role="status" className="font-bold">Teşekkürler, kaydınız alındı.</p> : (
          <form onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); const email = String(fd.get("email")), hp = String(fd.get("website") ?? ""), ms = spam.elapsed(); setError(""); start(async () => { const r = await subscribe(email, hp, ms); if (r.ok) setOk(true); else setError(r.error); }); }} className="relative flex w-full flex-col gap-2 sm:flex-row md:max-w-md"><Honeypot />
            <label htmlFor="bulten-eposta" className="sr-only">E-posta</label>
            <input id="bulten-eposta" name="email" type="email" required placeholder="E-posta adresiniz" className="h-11 flex-1 rounded-xl bg-white px-4 text-sm text-slate-900 placeholder:text-slate-500 outline-none focus:ring-4 focus:ring-action/40" />
            <button type="submit" disabled={pending} className={cn(actionButton)}>{pending ? "…" : "Haber Al!"}</button>
            {error && <p role="alert" className="text-sm text-rose-200 sm:basis-full">{error}</p>}
          </form>
        )}
      </div>
    </section>
  );
}
