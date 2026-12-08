import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/ui";
import { setMessageStatus } from "@/lib/admin-ops";
import { requirePerm } from "@/lib/auth";
import { all, type MessageRow } from "@/lib/db";
import { formatRecordDate } from "@/lib/passenger-export";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Mesajlar", robots: { index: false, follow: false } };
const label = { yeni: "Yeni", okundu: "Okundu", cevaplandi: "Cevaplandı" } as const;
const tone = { yeni: "bg-amber-100 text-amber-800", okundu: "bg-slate-100 text-slate-700", cevaplandi: "bg-emerald-100 text-emerald-800" } as const;

export default async function MessagesPage() {
  await requirePerm("mesaj");
  const rows = all<MessageRow>("SELECT * FROM messages ORDER BY (status = 'yeni') DESC, id DESC LIMIT 300");
  return (
    <>
      <PageTitle title="Mesajlar" sub={`${rows.filter((m) => m.status === "yeni").length} yeni mesaj · iletişim formundan gelenler`} />
      <Card><ul className="divide-y">{rows.length === 0 && <li className="p-8 text-center text-slate-500">Mesaj yok.</li>}
        {rows.map((m) => (
          <li key={m.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <p className="font-semibold text-navy">{m.name} <span className="text-xs font-normal text-slate-500">· <a href={`tel:${m.phone}`} className="underline">{m.phone}</a> · <a href={`mailto:${m.email}`} className="underline">{m.email}</a> · {formatRecordDate(m.created_at)}</span></p>
              <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-bold", tone[m.status])}>{label[m.status]}</span>
            </div>
            <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{m.body}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href={`mailto:${m.email}?subject=${encodeURIComponent("Mesajınız hakkında")}`} className="inline-flex h-9 items-center rounded-lg bg-navy px-3 text-xs font-bold text-white">E-postayla yanıtla</a>
              <a href={`https://wa.me/${m.phone.replace(/\D/g, "").replace(/^0/, "90")}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-3 text-xs font-bold text-white">WhatsApp</a>
              {(["okundu", "cevaplandi", "yeni"] as const).filter((s) => s !== m.status).map((s) => (
                <form key={s} action={setMessageStatus}><input type="hidden" name="id" value={m.id} /><input type="hidden" name="status" value={s} /><button className="h-9 rounded-lg border px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50">{s === "yeni" ? "Yeni yap" : `${label[s]} işaretle`}</button></form>
              ))}
            </div>
          </li>))}</ul></Card>
    </>
  );
}
