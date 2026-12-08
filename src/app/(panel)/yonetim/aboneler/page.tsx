import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/ui";
import { sendBulletin } from "@/lib/admin-bulletin";
import { requirePerm } from "@/lib/auth";
import { all, type SubscriberRow } from "@/lib/db";
import { mailConfigured } from "@/lib/mail";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bülten Aboneleri", robots: { index: false, follow: false } };

export default async function SubscribersPage({ searchParams }: PageProps<"/yonetim/aboneler">) {
  await requirePerm("mesaj");
  const sp = await searchParams;
  const rows = all<SubscriberRow>("SELECT * FROM subscribers ORDER BY id DESC LIMIT 1000");
  return (
    <>
      <PageTitle title="Bülten Aboneleri" sub={`${rows.length} abone`} />
      {sp.gonderildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{String(sp.gonderildi)} aboneye gönderildi{Number(sp.basarisiz) > 0 ? `, ${String(sp.basarisiz)} gönderim başarısız` : ""}.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <Card title="Toplu e-posta gönder" className="mb-6">
        <form action={sendBulletin} className="space-y-3 p-5">
          {!mailConfigured() && <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">SMTP ayarı (SMTP_HOST…) tanımlı değil; gönderim yapılamaz. Ayarlar için .env.example dosyasına bakın.</p>}
          <div><label htmlFor="subject" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Konu</label><input id="subject" name="subject" required maxLength={120} className="h-11 w-full rounded-lg border px-3 text-sm" /></div>
          <div><label htmlFor="body" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Mesaj (düz metin)</label><textarea id="body" name="body" required rows={8} maxLength={5000} className="w-full rounded-lg border p-3 text-sm" /></div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="onay" className="size-4" /> {rows.length} aboneye göndermeyi onaylıyorum (abonelikten çık bağlantısı otomatik eklenir)</label>
          <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Gönder</button>
        </form>
      </Card>
      <Card><ul className="divide-y">{rows.length === 0 && <li className="p-8 text-center text-slate-500">Abone yok.</li>}
        {rows.map((s) => <li key={s.id} className="flex justify-between gap-4 p-4 text-sm"><span>{s.email}</span><span className="text-slate-500">{s.created_at}</span></li>)}</ul></Card>
    </>
  );
}
