"use client";

import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { useState } from "react";
import { Link2, Phone } from "lucide-react";

const btn = "inline-flex min-h-11 items-center gap-2 rounded-xl border bg-white px-4 text-sm font-semibold text-navy hover:bg-slate-50";

export function ShareButtons({ title, whatsappUrl, telefon }: { title: string; whatsappUrl: string; telefon: string }) {
  const company = { telefon };
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(window.location.href); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch { /* pano erişimi yok */ }
  }
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={copy} className={btn}><Link2 className="size-4" aria-hidden />{copied ? "Bağlantı kopyalandı" : "Bağlantıyı Kopyala"}</button>
      <a className={btn} target="_blank" rel="noopener noreferrer" href={`${whatsappUrl}?text=${encodeURIComponent(`${title} hakkında bilgi almak istiyorum.`)}`}><WhatsAppIcon className="size-4 text-emerald-600" aria-hidden />WhatsApp&apos;tan Sor</a>
      <a className={btn} href={`tel:${company.telefon.replace(/\s/g, "")}`}><Phone className="size-4" aria-hidden />{company.telefon}</a>
    </div>
  );
}
