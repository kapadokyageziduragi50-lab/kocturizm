import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { deleteCampaignAction, deleteFaqAction, saveCampaignAction, saveFaqAction } from "@/lib/admin-content";
import { requirePerm } from "@/lib/auth";
import { getFaqs, listAdminCampaigns } from "@/lib/content-store";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kampanyalar ve SSS", robots: { index: false, follow: false } };
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";
const gradNames: Record<string, string> = { "from-navy to-[#2a5cb8]": "lacivert", "from-emerald-700 to-teal-500": "yesil", "from-orange-700 to-amber-500": "turuncu", "from-violet-700 to-fuchsia-500": "mor", "from-pink-600 to-rose-400": "pembe" };

export default async function CampaignsAdminPage({ searchParams }: PageProps<"/yonetim/kampanyalar">) {
  await requirePerm("icerik");
  const sp = await searchParams;
  const list = listAdminCampaigns();
  const edit = typeof sp.duzenle === "string" ? list.find((x) => x.campaign.slug === sp.duzenle) : undefined;
  const faqs = getFaqs();
  const editFaq = typeof sp.sss === "string" ? faqs.find((f) => String(f.id) === sp.sss) : undefined;
  const c = edit?.campaign;
  return (
    <>
      <PageTitle title="Kampanyalar ve SSS" sub="Ana sayfa kampanya vitrini, /kampanyalar ve Sık Sorulan Sorular" />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Kaydedildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Kampanyalar">
          <ul className="divide-y">{list.length === 0 && <li className="p-6 text-center text-slate-500">Kampanya yok.</li>}
            {list.map(({ campaign: k, active }) => (
              <li key={k.slug} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div><p className="font-bold text-navy">{k.title}</p><p className="text-slate-500">{k.badge} · {formatDate(k.validUntil)} {active ? "" : "· yayında değil"}</p></div>
                <div className="flex gap-2">
                  <Link href={`/yonetim/kampanyalar?duzenle=${k.slug}`} className="inline-flex h-10 items-center rounded-lg border px-3 font-semibold text-navy">Düzenle</Link>
                  <form action={deleteCampaignAction}><input type="hidden" name="slug" value={k.slug} /><button className="h-10 rounded-lg border border-rose-200 px-3 font-semibold text-rose-700">Sil</button></form>
                </div>
              </li>))}</ul>
        </Card>
        <Card title={c ? "Kampanyayı düzenle" : "Yeni kampanya"}>
          <form key={c?.slug ?? "yeni"} action={saveCampaignAction} className="grid gap-3 p-5 sm:grid-cols-2">
            {c && <input type="hidden" name="slug" value={c.slug} />}
            <div className="sm:col-span-2"><label htmlFor="ctitle" className={lab}>Başlık</label><input id="ctitle" name="title" required maxLength={140} defaultValue={c?.title} className={inp} /></div>
            <div className="sm:col-span-2"><label htmlFor="csub" className={lab}>Alt metin</label><input id="csub" name="subtitle" maxLength={240} defaultValue={c?.subtitle} className={inp} /></div>
            <div><label htmlFor="cbadge" className={lab}>Rozet</label><input id="cbadge" name="badge" required maxLength={60} defaultValue={c?.badge} className={inp} /></div>
            <div><label htmlFor="cuntil" className={lab}>Son geçerlilik</label><input id="cuntil" name="validUntil" type="date" required defaultValue={c?.validUntil} className={inp} /></div>
            <div><label htmlFor="chref" className={lab}>Bağlantı (örn. /turlar?kategori=ege)</label><input id="chref" name="href" maxLength={160} defaultValue={c?.href ?? "/turlar"} className={inp} /></div>
            <div><label htmlFor="cgrad" className={lab}>Renk</label><select id="cgrad" name="grad" defaultValue={c ? gradNames[c.grad] ?? "lacivert" : "lacivert"} className={inp}><option value="lacivert">Lacivert</option><option value="yesil">Yeşil</option><option value="turuncu">Turuncu</option><option value="mor">Mor</option><option value="pembe">Pembe</option></select></div>
            <div className="sm:col-span-2"><label htmlFor="ccond" className={lab}>Koşullar (her satır bir madde)</label><textarea id="ccond" name="conditions" rows={4} defaultValue={c?.conditions.join("\n")} className="w-full rounded-lg border p-3 text-sm" /></div>
            <label className="flex items-center gap-2 text-sm sm:col-span-2"><input type="checkbox" name="active" defaultChecked={edit ? edit.active : true} className="size-4" /> Sitede yayında</label>
            <div className="flex gap-2 sm:col-span-2"><button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Kaydet</button>{c && <Link href="/yonetim/kampanyalar" className="inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold">Yeni ekle</Link>}</div>
          </form>
        </Card>
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <Card title="Sık sorulan sorular">
          <ul className="divide-y">{faqs.map((f) => (
            <li key={f.id} className="flex flex-wrap items-start justify-between gap-3 p-4 text-sm">
              <div className="min-w-0 flex-1"><p className="font-bold text-navy">{f.q}</p><p className="line-clamp-2 text-slate-600">{f.a}</p></div>
              <div className="flex gap-2"><Link href={`/yonetim/kampanyalar?sss=${f.id}`} className="inline-flex h-10 items-center rounded-lg border px-3 font-semibold text-navy">Düzenle</Link>
                <form action={deleteFaqAction}><input type="hidden" name="id" value={f.id} /><button className="h-10 rounded-lg border border-rose-200 px-3 font-semibold text-rose-700">Sil</button></form></div>
            </li>))}</ul>
        </Card>
        <Card title={editFaq ? "Soruyu düzenle" : "Yeni soru"}>
          <form key={editFaq?.id ?? "yeni"} action={saveFaqAction} className="space-y-3 p-5">
            {editFaq && <input type="hidden" name="id" value={editFaq.id} />}
            <div><label htmlFor="fq" className={lab}>Soru</label><input id="fq" name="q" required maxLength={200} defaultValue={editFaq?.q} className={inp} /></div>
            <div><label htmlFor="fa" className={lab}>Cevap</label><textarea id="fa" name="a" required rows={4} maxLength={1500} defaultValue={editFaq?.a} className="w-full rounded-lg border p-3 text-sm" /></div>
            <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Kaydet</button>
          </form>
        </Card>
      </div>
    </>
  );
}
