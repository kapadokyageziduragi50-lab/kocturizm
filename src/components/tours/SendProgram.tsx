"use client";

import { useRef, useState, useTransition } from "react";
import { Check, Download, FileText, Send, Smartphone } from "lucide-react";
import { sendProgramToPhone } from "@/lib/program-actions";
import { cn } from "@/lib/utils";

/** Tur programını (Word) cep telefonuna gönderme kutusu; her durumda doğrudan indirme bağlantısı da sunulur. */
export function SendProgram({ slug }: { slug: string }) {
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [hp, setHp] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const openedAt = useRef(0);
  const download = `/api/tur-programi/${slug}`;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    start(async () => {
      const r = await sendProgramToPhone({ slug, phone, hp, ms: Date.now() - openedAt.current });
      setMsg(r.ok ? { ok: true, text: r.message } : { ok: false, text: r.error });
    });
  }

  return (
    <div className="rounded-2xl border-2 border-navy/15 bg-slate-50">
      <button type="button" aria-expanded={open} onClick={() => { if (!open) openedAt.current = Date.now(); setOpen(!open); }} className="flex min-h-12 w-full items-center gap-3 p-4 text-left">
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-white"><Smartphone className="size-5" aria-hidden /></span>
        <span className="flex-1"><span className="block font-extrabold text-navy">Tur Programını Telefonuma Gönder</span><span className="block text-xs text-slate-600">Cep numaranızı yazın, tur programı Word dosyası olarak telefonunuza gelsin.</span></span>
        <FileText className="size-5 shrink-0 text-navy" aria-hidden />
      </button>
      {open && (
        <form onSubmit={submit} className="space-y-3 px-4 pb-4">
          <div className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor={`program-tel-${slug}`} className="sr-only">Cep telefonu</label>
            <input id={`program-tel-${slug}`} required type="tel" inputMode="tel" autoComplete="tel" placeholder="05xx xxx xx xx" pattern="[+0-9 ()\-]{10,20}" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-11 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-action focus:ring-4 focus:ring-action/15" />
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={hp} onChange={(e) => setHp(e.target.value)} />
            <button type="submit" disabled={pending} className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-navy px-5 text-sm font-bold text-white hover:bg-navy-light disabled:opacity-60"><Send className="size-4" aria-hidden /> {pending ? "Gönderiliyor…" : "Gönder"}</button>
          </div>
          {msg && <p role={msg.ok ? "status" : "alert"} className={cn("flex items-start gap-1.5 text-sm font-semibold", msg.ok ? "text-emerald-700" : "text-rose-700")}>{msg.ok && <Check className="mt-0.5 size-4 shrink-0" aria-hidden />}{msg.text}</p>}
          <p className="text-[11px] text-slate-500">Numaranız yalnızca bu gönderim için kullanılır. Program WhatsApp veya SMS ile iletilir.</p>
          <a href={download} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-navy underline"><Download className="size-4" aria-hidden /> Tur programını Word olarak indir</a>
        </form>
      )}
    </div>
  );
}
