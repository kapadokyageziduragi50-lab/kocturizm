import type { Metadata } from "next";
import { Database, Download } from "lucide-react";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePerm } from "@/lib/auth";
import { one } from "@/lib/db";
import { iyzicoConfigured } from "@/lib/iyzico";
import { backupNow } from "@/lib/admin-system";
import { copyStatus, listBackups } from "@/lib/backup";
import { getRateInfo } from "@/lib/fx";
import { formatRecordDate } from "@/lib/passenger-export";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Sistem / Yedek", robots: { index: false, follow: false } };
const n = (t: string) => one<{ n: number }>(`SELECT COUNT(*) AS n FROM ${t}`)?.n ?? 0;

export default async function SystemPage({ searchParams }: PageProps<"/yonetim/sistem">) {
  await requirePerm("yedek");
  const sp = await searchParams;
  const fx = await getRateInfo();
  const backups = listBackups();
  const items: [string, string][] = [
    ["Rezervasyon", String(n("reservations"))], ["Üye", String(n("users"))], ["Mesaj", String(n("messages"))], ["Gider kaydı", String(n("expenses"))], ["İşlem kaydı", String(n("audit_log"))],
    ["Kartla ödeme (iyzico)", iyzicoConfigured() ? "Açık" : "Kapalı (anahtar yok)"], ["Google Sheets", process.env.GOOGLE_SHEETS_WEBHOOK_URL ? "Bağlı" : "Bağlı değil"], ["E-posta (SMTP)", process.env.SMTP_HOST ? "Açık" : "Kapalı"],
    ["Yedeğin ikinci kopyası", copyStatus().text],
    ["Kurlar", fx.source === "env" ? "Ortamdan (sabit)" : fx.source === "tcmb" ? `TCMB canlı: €${fx.rates.EUR} · ${fx.rates.USD}` : "ÖRNEK kur kullanılıyor (TCMB'ye ulaşılamadı)"],
  ];
  return (
    <>
      <PageTitle title="Sistem / Yedek" sub="Veritabanı yedeği ve bağlantı durumları" />
      {sp.yedeklendi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Yedek alındı.</p>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Veritabanı yedeği">
          <div className="space-y-3 p-5 text-sm text-slate-700">
            <p>Tüm rezervasyon, müşteri, gider, tur ve kullanıcı verilerini içeren SQLite dosyasının güvenli bir kopyasını indirir. <b>Kimlik/pasaport numaraları şifrelidir</b>; dosyayı açabilmek için sunucudaki <code>DATA_ENCRYPTION_KEY</code> (veya <code>AUTH_SECRET</code>) değeri de saklanmalıdır.</p>
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/yonetim/sistem/yedek" className="inline-flex h-11 items-center gap-2 rounded-xl bg-navy px-5 font-bold text-white hover:bg-navy-light"><Download className="size-4" aria-hidden /> Yedeği indir (.db)</a>
            <p className="text-xs text-slate-500">İndirme işlemi kayda alınır. Sunucu her gün otomatik yedek alır (son 14 yedek saklanır); ikinci kopya açıksa yedek şifrelenip tur fotoğraflarıyla birlikte ayrı klasöre de yazılır.</p>
          </div>
        </Card>
        <Card title="Sunucudaki yedekler">
          <form action={backupNow} className="border-b p-4"><button className="h-10 rounded-lg border border-navy px-4 text-sm font-semibold text-navy">Şimdi yedek al</button></form>
          <ul className="divide-y">{backups.length === 0 && <li className="p-4 text-sm text-slate-500">Henüz otomatik yedek yok (sunucu açıldıktan kısa süre sonra ilk yedek alınır).</li>}
            {backups.map((b) => <li key={b.name} className="flex items-center justify-between gap-3 p-3 text-sm"><span><span className="font-mono">{b.name}</span> <span className="text-xs text-slate-500">{formatRecordDate(b.at.toISOString())} · {Math.round(b.size / 1024)} KB</span></span><a href={`/yonetim/sistem/yedek/${b.name}`} className="font-semibold text-navy underline">İndir</a></li>)}</ul>
        </Card>
        <Card title="Durum"><dl className="divide-y">{items.map(([k, v]) => <div key={k} className="flex justify-between gap-4 p-4 text-sm"><dt className="flex items-center gap-2 text-slate-600"><Database className="size-4" aria-hidden /> {k}</dt><dd className="font-semibold text-navy">{v}</dd></div>)}</dl></Card>
      </div>
    </>
  );
}
