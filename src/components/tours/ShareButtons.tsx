"use client";

import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { useState } from "react";
import { Link2, Phone } from "lucide-react";

const btn = "inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition hover:border-navy/30 hover:text-navy";
const waBtn = "inline-flex min-h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-700 px-5 text-sm font-bold text-white shadow-sm transition hover:brightness-110";

export function ShareButtons({ title, whatsappUrl, telefon }: { title: string; whatsappUrl: string; telefon: string }) {
  const company = { telefon };
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* pano erişimi yok */ }
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <a className={waBtn} target="_blank" rel="noopener noreferrer" href={`${whatsappUrl}?text=${encodeURIComponent(`${title} hakkında bilgi almak istiyorum.`)}`}><WhatsAppIcon className="size-4" variant="mono" />WhatsApp&apos;tan Sor</a>
      <a className={btn} href={`tel:${company.telefon.replace(/\s/g, "")}`}><Phone className="size-4" aria-hidden />{company.telefon}</a>
      <button type="button" onClick={copy} className={btn}><Link2 className="size-4" aria-hidden />{copied ? "Bağlantı kopyalandı" : "Bağlantıyı Kopyala"}</button>
    </div>
  );
}
