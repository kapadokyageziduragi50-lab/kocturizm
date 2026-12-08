"use client";

import { useState } from "react";
import { MessageCircle, X } from "lucide-react";

const questions = ["Hangi tur bana uygun?", "İptal ve iade koşulları nelerdir?", "Erken rezervasyon indirimi var mı?", "Çocuk indirimi uygulanıyor mu?"];

export function ChatBubble({ whatsappUrl }: { whatsappUrl: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="fixed bottom-24 right-4 z-30 flex flex-col items-end gap-3 lg:bottom-6">
      {open && (
        <div role="dialog" aria-label="Yardım" className="w-72 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-black/10">
          <p className="mb-1 font-bold text-navy">Kararsız mısınız?</p>
          <p className="mb-3 text-sm text-slate-600">Sık sorulan sorulardan birini seçin, WhatsApp&apos;ta size yardımcı olalım.</p>
          <div className="flex flex-col gap-2">
            {questions.map((q) => (
              <a key={q} href={`${whatsappUrl}?text=${encodeURIComponent(q)}`} target="_blank" rel="noopener noreferrer" className="rounded-lg border px-3 py-2 text-sm text-navy hover:bg-slate-50">{q}</a>
            ))}
          </div>
        </div>
      )}
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-navy shadow-xl ring-1 ring-black/10">
        {open ? <X className="size-5" aria-hidden /> : <MessageCircle className="size-5 text-action" aria-hidden />}
        <span className="hidden sm:inline">{open ? "Kapat" : "Kararsız mısınız? Bize sorun"}</span>
        <span className="sr-only sm:hidden">Yardım</span>
      </button>
    </div>
  );
}
