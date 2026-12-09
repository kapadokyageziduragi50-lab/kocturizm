import type { Metadata } from "next";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { addOptout, removeOptout, sendBulkMessage } from "@/lib/admin-notify";
import { requirePerm } from "@/lib/auth";
import { listOptouts } from "@/lib/optout";
import { CHANNELS, CHANNEL_NAMES, MAX_BULK, channelStatus, filterOf, listRecipients, logSummary, recentLog } from "@/lib/notifications";
import { renderTemplate, smsSegments } from "@/lib/notify-text";
import { getTours } from "@/lib/tour-store";
import { fmtPhone } from "@/lib/customers";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Müşteri Bildirimleri", robots: { index: false, follow: false } };

const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const field = "h-11 w-full rounded-lg border px-3 text-sm";
const STATUS: Record<string, string> = { gonderildi: "Gönderildi", simulasyon: "Simülasyon", hata: "Hata", atlandi: "Atlandı" };

export default async function NotifyPage({ searchParams }: PageProps<"/yonetim/bildirimler">) {
  await requirePerm("mesaj");
  const sp = await searchParams;
  const f = filterOf((k) => (typeof sp[k] === "string" ? (sp[k] as string) : null));
  const { recipients, excluded } = listRecipients(f);
  const st = channelStatus(), log = recentLog(60), sum = logSummary();
  const tours = getTours().filter((t) => t.category !== "kiralama" && t.category !== "bilet");
  const optouts = listOptouts();
  const sample = recipients[0];
  const example = "Merhaba {ad}, {tur} ({tarih}) turunuz için hatırlatma: biniş noktasında 15 dk önce hazır olunuz. İyi yolculuklar!";
  const preview = sample ? renderTemplate(example, sample.vars) : "";
  return (
    <>
      <PageTitle title="Müşteri Bildirimleri" sub="Ödeme sonrası otomatik SMS/WhatsApp ve geçmiş müşterilere toplu bilgilendirme" />
      {typeof sp.kuyruk === "string" && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{sp.kuyruk} kişiye gönderim başlatıldı; ilerleme aşağıdaki kayıtlarda görünür (sayfayı yenileyin).</p>}
      {sp.optout === "ok" && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Numara listeye eklendi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}

      <Card title="Kanal durumu" className="mb-6">
        <ul className="divide-y text-sm">
          {CHANNELS.map((c) => <li key={c} className="flex flex-wrap items-center justify-between gap-2 p-4"><span className="font-bold text-navy">{CHANNEL_NAMES[c]}</span><span className={st[c].ready ? "font-semibold text-emerald-700" : "text-amber-700"}>{st[c].ready ? "Hazır" : "Kapalı"} · {st[c].note}</span></li>)}
        </ul>
        <p className="border-t p-4 text-xs text-slate-500">Ödeme başarılı olunca müşteriye rezervasyon kodu ve tur bilgisi otomatik gider (her rezervasyon için kanal başına bir kez). Kurulum: .env.example → NETGSM_*, WHATSAPP_*. Denemek için NOTIFY_MODE=test (gerçekte göndermez).</p>
      </Card>

      <Card title="Geçmiş müşterilere toplu bilgilendirme" className="mb-6">
        <form method="get" className="grid gap-3 border-b p-5 sm:grid-cols-4">
          <div className="sm:col-span-2"><label htmlFor="tur" className={lab}>Tur</label>
            <select id="tur" name="tur" defaultValue={f.tur ?? ""} className={field}><option value="">Tüm turlar</option>{tours.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}</select></div>
          <div><label htmlFor="from" className={lab}>Hareket (başlangıç)</label><input id="from" name="from" type="date" defaultValue={f.from ?? ""} className={field} /></div>
          <div><label htmlFor="to" className={lab}>Hareket (bitiş)</label><input id="to" name="to" type="date" defaultValue={f.to ?? ""} className={field} /></div>
          <label className="flex items-center gap-2 text-sm sm:col-span-3"><input type="checkbox" name="paidOnly" value="1" defaultChecked={f.paidOnly !== false} className="size-4" /> Yalnızca ödemesi tamamlananlar</label>
          <button className="h-11 rounded-xl border-2 border-navy px-6 text-sm font-bold text-navy">Alıcıları göster</button>
        </form>
        <form action={sendBulkMessage} className="space-y-3 p-5">
          <input type="hidden" name="tur" value={f.tur ?? ""} /><input type="hidden" name="from" value={f.from ?? ""} /><input type="hidden" name="to" value={f.to ?? ""} /><input type="hidden" name="paidOnly" value={f.paidOnly === false ? "0" : "1"} />
          <p className="text-sm"><strong className="text-navy">{recipients.length}</strong> alıcı{excluded.optout > 0 && ` · ${excluded.optout} kişi mesaj almak istemediği için hariç`}{excluded.invalid > 0 && ` · ${excluded.invalid} geçersiz telefon atlandı`}. Telefon başına tek mesaj (son rezervasyonun bilgileri kullanılır).</p>
          <fieldset><legend className={lab}>Kanal</legend><div className="flex flex-wrap gap-4">{CHANNELS.map((c) => <label key={c} className={`flex items-center gap-2 text-sm ${st[c].ready ? "" : "opacity-50"}`}><input type="checkbox" name="kanal" value={c} disabled={!st[c].ready} className="size-4" /> {CHANNEL_NAMES[c]}</label>)}</div></fieldset>
          <div><label htmlFor="text" className={lab}>Mesaj (en çok 600 karakter)</label>
            <textarea id="text" name="text" required rows={5} maxLength={600} defaultValue={example} className="w-full rounded-lg border p-3 text-sm" />
            <p className="mt-1 text-xs text-slate-500">Yer tutucular: {"{ad} {tur} {tarih} {kod} {kisi} {binis} {link}"}. SMS sonuna &quot;istemiyorsanız … bildirin&quot; satırı otomatik eklenir. Türkçe karakterli SMS 70 karakterden sonra parçalanır ve parça başına ücretlenir (örnek mesaj ≈ {smsSegments(preview || example)} parça).</p></div>
          {sample && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700"><span className="font-bold text-navy">Örnek alıcı ({fmtPhone(sample.phone)}):</span> {preview}</p>}
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="ticari" className="mt-0.5 size-4" /> Bu mesaj reklam/kampanya değil, rezervasyonla ilgili bilgilendirmedir. (Reklam içerikli ileti için müşterinin İYS üzerinden ticari ileti izni gerekir.)</label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="onay" className="mt-0.5 size-4" /> {recipients.length} kişiye göndermeyi onaylıyorum (tek seferde en fazla {MAX_BULK}).</label>
          <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Gönder</button>
        </form>
      </Card>

      <Card title="Mesaj almak istemeyenler" className="mb-6">
        <form action={addOptout} className="flex flex-wrap items-end gap-3 border-b p-5">
          <div><label htmlFor="phone" className={lab}>Telefon</label><input id="phone" name="phone" required placeholder="05XX XXX XX XX" className={field} /></div>
          <div><label htmlFor="note" className={lab}>Not</label><input id="note" name="note" maxLength={100} className={field} /></div>
          <button className="h-11 rounded-xl border-2 border-navy px-6 text-sm font-bold text-navy">Listeye ekle</button>
        </form>
        <ul className="divide-y text-sm">{optouts.length === 0 && <li className="p-5 text-slate-500">Liste boş.</li>}
          {optouts.map((o) => <li key={o.phone} className="flex flex-wrap items-center justify-between gap-2 p-3"><span>{fmtPhone(o.phone)}<span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">RED</span>{o.source === "whatsapp" ? " · WhatsApp\u0027tan yazdı" : o.source === "yonetim" ? " · elle eklendi" : ""}{o.note ? ` · ${o.note}` : ""}</span><form action={removeOptout}><input type="hidden" name="phone" value={o.phone} /><button className="text-xs font-semibold text-rose-700 underline">Engeli kaldır</button></form></li>)}</ul>
      </Card>

      <Card title={`Gönderim kayıtları (son ${log.length}${sum.length ? " · " + sum.map((s) => `${STATUS[s.status] ?? s.status}: ${s.n}`).join(", ") : ""})`}>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
          <thead><tr><th className={th}>Zaman</th><th className={th}>Kanal</th><th className={th}>Tür</th><th className={th}>Telefon</th><th className={th}>Durum</th><th className={th}>Mesaj / hata</th></tr></thead>
          <tbody className="divide-y">{log.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-500">Henüz gönderim yok.</td></tr>}
            {log.map((l) => <tr key={l.id}><td className="p-3 whitespace-nowrap text-slate-500">{l.at}</td><td className="p-3">{CHANNEL_NAMES[l.channel]}</td><td className="p-3">{l.kind === "odeme" ? "Ödeme" : "Toplu"}</td><td className="p-3 whitespace-nowrap">{fmtPhone(l.phone)}</td><td className={`p-3 font-semibold ${l.status === "hata" ? "text-rose-700" : l.status === "atlandi" ? "text-amber-700" : "text-emerald-700"}`}>{STATUS[l.status] ?? l.status}</td><td className="p-3 text-slate-600">{l.error ?? l.preview}</td></tr>)}</tbody>
        </table></div>
      </Card>
    </>
  );
}
