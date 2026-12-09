import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/ui";
import { saveBranches, saveCompany } from "@/lib/admin-settings";
import { requirePerm } from "@/lib/auth";
import { getBranches, getCompany, type Company } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Site Ayarları", robots: { index: false, follow: false } };
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";

function Field({ name, label, c, max, wide, ph }: { name: keyof Company; label: string; c: Company; max: number; wide?: boolean; ph?: string }) {
  return <div className={wide ? "sm:col-span-2" : undefined}><label htmlFor={name} className={lab}>{label}</label><input id={name} name={name} defaultValue={c[name]} maxLength={max} placeholder={ph} className={inp} /></div>;
}

export default async function SettingsPage({ searchParams }: PageProps<"/yonetim/ayarlar">) {
  await requirePerm("ayar");
  const sp = await searchParams;
  const c = getCompany();
  const branches = getBranches().map((b) => `${b.city} | ${b.name} | ${b.address} | ${b.phone}`).join("\n");
  return (
    <>
      <PageTitle title="Site Ayarları" sub="Şirket, iletişim, TÜRSAB belge bilgisi, şubeler, sosyal medya ve üst şerit" />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Kaydedildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <Card title="Şirket ve iletişim" className="mb-6">
        <form action={saveCompany} className="grid gap-4 p-5 sm:grid-cols-2">
          <Field name="agencyName" label="Acenta adı" c={c} max={80} />
          <Field name="legalName" label="Ticari unvan" c={c} max={160} />
          <Field name="tursabBelgeNo" label="TÜRSAB belge no" c={c} max={40} />
          <Field name="tursabGrup" label="TÜRSAB grup" c={c} max={4} />
          <Field name="telefon" label="Çağrı merkezi telefonu" c={c} max={30} />
          <Field name="whatsapp" label="WhatsApp numarası (üst şerit ve site genelindeki WhatsApp bağlantıları)" c={c} max={30} />
          <Field name="kiralamaTelefon" label="Otobüs kiralama iletişim numarası" c={c} max={30} />
          <Field name="eposta" label="E-posta" c={c} max={120} />
          <Field name="adres" label="Merkez adresi" c={c} max={240} wide />
          <Field name="instagram" label="Instagram bağlantısı" c={c} max={200} ph="https://instagram.com/…" />
          <Field name="facebook" label="Facebook bağlantısı" c={c} max={200} ph="https://facebook.com/…" />
          <Field name="youtube" label="YouTube bağlantısı" c={c} max={200} ph="https://youtube.com/…" />
          <div className="hidden sm:block" />
          <Field name="topbarCampaign" label="Üst şerit kampanya metni (boşsa gizlenir)" c={c} max={80} />
          <Field name="topbarHref" label="Üst şerit bağlantısı" c={c} max={120} />
          <h3 className="border-t pt-4 text-sm font-bold text-navy sm:col-span-2">Kırmızı kampanya bandı (sayfanın en üstü, kar yağışlı, geri sayımlı)</h3>
          <Field name="promoTitle" label="Başlık (boşsa band gizlenir)" c={c} max={80} />
          <Field name="promoText" label="Alt metin" c={c} max={140} />
          <div><label htmlFor="promoEnd" className={lab}>Bitiş tarihi ve saati (süre dolunca band kendiliğinden kalkar)</label><input id="promoEnd" name="promoEnd" type="datetime-local" defaultValue={c.promoEnd} className={inp} /></div>
          <Field name="promoButton" label="Buton yazısı" c={c} max={30} />
          <Field name="promoHref" label="Buton bağlantısı" c={c} max={120} />
          <div className="sm:col-span-2"><button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Kaydet</button></div>
        </form>
      </Card>
      <Card title="Şubeler (acentelerimiz)">
        <form action={saveBranches} className="space-y-3 p-5">
          <label htmlFor="branches" className={lab}>Her satır: Şehir | Şube adı | Adres | Telefon</label>
          <textarea id="branches" name="branches" rows={6} defaultValue={branches} className="w-full rounded-lg border p-3 font-mono text-sm" />
          <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Şubeleri kaydet</button>
        </form>
      </Card>
    </>
  );
}
