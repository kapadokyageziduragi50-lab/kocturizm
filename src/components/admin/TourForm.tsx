import Image from "next/image";
import Link from "next/link";
import { categories, type RawTour } from "@/data/tours";
import { saveTour } from "@/lib/admin-actions";

const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";
const area = "w-full rounded-lg border bg-white p-3 text-sm";
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";

function F({ label, hint, children, wide }: { label: string; hint?: string; children: React.ReactNode; wide?: boolean }) {
  return <div className={wide ? "md:col-span-2 xl:col-span-3" : ""}><label className={lab}>{label}</label>{children}{hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}</div>;
}

export function TourForm({ tour, active = true, error }: { tour?: RawTour; active?: boolean; error?: string }) {
  const isNew = !tour;
  const v = tour;
  return (
    <form action={saveTour} className="space-y-6">
      <input type="hidden" name="mode" value={isNew ? "new" : "edit"} />
      {error && <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">{error}</p>}
      <section className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:grid-cols-2 xl:grid-cols-3">
        <h2 className="font-bold text-navy md:col-span-2 xl:col-span-3">Temel bilgiler</h2>
        <F label="Tur kodu" hint="Örn: Niğkoç-101. Boşsa otomatik verilir."><input name="tourCode" maxLength={30} defaultValue={v?.tourCode} className={inp} /></F>
        <F label="Adres (slug)" hint={isNew ? "Örn: kapadokya-balon-3-gece (sonradan değiştirilemez)" : "Değiştirilemez"}><input name="slug" required defaultValue={v?.slug} readOnly={!isNew} className={`${inp} ${isNew ? "" : "bg-slate-100"}`} /></F>
        <F label="Tur başlığı" wide={false}><input name="title" required defaultValue={v?.title} className={inp} /></F>
        <F label="Kategori"><select name="category" defaultValue={v?.category ?? "kapadokya"} className={inp}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></F>
        <F label="Destinasyon"><input name="destination" required defaultValue={v?.destination} placeholder="Mardin – Şanlıurfa" className={inp} /></F>
        <F label="Bölge"><input name="region" defaultValue={v?.region} className={inp} /></F>
        <F label="Etiket (rozet)" hint="Kart köşesinde görünür: Popüler Tur, Doğa Turu, Kış Turu, Kültür Turu, Tarihi Tur, Ekstra Avantaj, Özel Rota"><input name="badge" list="rozetler" defaultValue={v?.badge} maxLength={30} className={inp} /><datalist id="rozetler">{["Popüler Tur", "Doğa Turu", "Kış Turu", "Kültür Turu", "Tarihi Tur", "Ekstra Avantaj", "Özel Rota"].map((b) => <option key={b} value={b} />)}</datalist></F>
        <F label="Ülke" hint="Yurt dışı turlarında filtre için (örn. İtalya)"><input name="country" defaultValue={v?.country} className={inp} /></F>
        <F label="Kalkış şehri"><input name="departureCity" required defaultValue={v?.departureCity ?? "İstanbul"} className={inp} /></F>
        <F label="Ulaşım"><select name="transport" defaultValue={v?.transport ?? "ucak"} className={inp}><option value="ucak">Uçaklı</option><option value="otobus">Otobüslü</option><option value="karma">Uçak + Otobüs</option></select></F>
        <F label="Gece sayısı" hint="Gün sayısı otomatik (gece + 1)"><input name="nights" type="number" min={0} max={30} required defaultValue={v?.nights ?? 2} className={inp} /></F>
        <F label="Konaklama"><input name="hotel" required defaultValue={v?.hotel} placeholder="4* butik otel" className={inp} /></F>
        <F label="Özet" wide><textarea name="summary" required rows={2} defaultValue={v?.summary} className={area} /></F>
      </section>
      <section className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:grid-cols-2 xl:grid-cols-3">
        <h2 className="font-bold text-navy md:col-span-2 xl:col-span-3">Fiyat, tarih ve kontenjan</h2>
        <F label="Fiyat (₺)"><input name="price" type="number" min={100} required defaultValue={v?.price} className={inp} /></F>
        <F label="Eski fiyat (indirim varsa)"><input name="oldPrice" type="number" defaultValue={v?.oldPrice} className={inp} /></F>
        <F label="Haftalık sefer günü" hint="Seçilirse her hafta bu günde hareket vardır (önümüzdeki 26 hafta). Aşağıdaki tarihlere ek olarak çalışır."><select name="weeklyDay" defaultValue={v?.weeklyDay ?? ""} className={inp}><option value="">Yok (yalnızca aşağıdaki tarihler)</option>{["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"].map((g, i) => <option key={g} value={i}>Her {g.toLowerCase()}</option>)}</select></F>
        <F label="Hareket günleri (AA-GG)" hint="Virgülle: 05-14, 06-11. Sistem her yıl bugünden sonraki ilk tarihi seçer."><input name="departureDays" defaultValue={v?.departureDays.join(", ")} className={inp} /></F>
        <F label="Asgari kişi"><input name="minPeople" type="number" min={1} required defaultValue={v?.minPeople ?? 10} className={inp} /></F>
        <F label="Azami kişi (tek rezervasyon)"><input name="maxPeople" type="number" min={1} required defaultValue={v?.maxPeople ?? 30} className={inp} /></F>
        <F label="Fiyat birimi" hint="Boşsa kişi başı; örn. araç / gün"><input name="priceUnit" maxLength={40} defaultValue={v?.priceUnit} className={inp} /></F>
        <F label="Çocuk fiyatı (%)" hint="Yetişkin fiyatının yüzdesi; boşsa %75"><input name="childPercent" type="number" min={1} max={100} defaultValue={v?.childPercent} className={inp} /></F>
        <F label="Hareket başına koltuk" hint="Boşsa örnek kontenjan formülü kullanılır; gerçek sayıyı girin."><input name="capacity" type="number" min={0} defaultValue={v?.capacity} className={inp} /></F>
      </section>
      <section className="grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:grid-cols-2">
        <h2 className="font-bold text-navy md:col-span-2">İçerik</h2>
        <F label="Öne çıkanlar" hint="Her satıra bir madde"><textarea name="highlights" rows={5} defaultValue={v?.highlights.join("\n")} className={area} /></F>
        <F label="Program" hint="Her satır bir gün: Başlık | Açıklama"><textarea name="itinerary" required rows={5} defaultValue={v?.itinerary.map((d) => `${d.title} | ${d.description}`).join("\n")} className={area} /></F>
        <F label="Fiyata dahil" hint="Her satıra bir madde"><textarea name="included" required rows={5} defaultValue={v?.included.join("\n")} className={area} /></F>
        <F label="Fiyata dahil değil" hint="Her satıra bir madde"><textarea name="excluded" rows={5} defaultValue={v?.excluded.join("\n")} className={area} /></F>
        <F label="İptal / iade koşulları" hint="Boşsa standart koşul metni kullanılır"><textarea name="cancellationPolicy" rows={4} defaultValue={v?.cancellationPolicy} className={area} /></F>
        <F label="Gerekli belgeler (yurt dışı)"><textarea name="documents" rows={4} defaultValue={v?.documents} className={area} /></F>
      </section>
      <section className="space-y-3 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <h2 className="font-bold text-navy">Fotoğraflar</h2>
        {v?.photos && v.photos.length > 0 && (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">{v.photos.map((n) => (
            <li key={n} className="space-y-1"><Image src={`/api/foto/${n}`} alt="Yüklü tur fotoğrafı" width={320} height={240} unoptimized className="aspect-[4/3] w-full rounded-lg object-cover" />
              <label className="flex items-center gap-2 text-xs text-rose-700"><input type="checkbox" name="removePhoto" value={n} className="size-4" /> Kaldır</label></li>
          ))}</ul>
        )}
        <div><label className={lab} htmlFor="newPhotos">Yeni fotoğraf ekle</label><input id="newPhotos" name="newPhotos" type="file" accept="image/jpeg,image/png,image/webp" multiple className="block w-full text-sm" /><p className="mt-1 text-xs text-slate-500">JPG/PNG/WebP, dosya başına en fazla 8 MB; otomatik 1600 px WebP&apos;ye çevrilir. Yüklenen fotoğraflar varsa sitede bunlar gösterilir (ilki kapak).</p></div>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
        <label className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-navy"><input type="checkbox" name="active" defaultChecked={active} className="size-5" /> Sitede yayında</label>
        <div className="flex gap-3"><Link href="/yonetim/turlar" className="inline-flex h-11 items-center rounded-xl border px-5 text-sm font-semibold text-slate-700">Vazgeç</Link><button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white hover:bg-navy-light">Kaydet</button></div>
      </div>
      <p className="text-xs text-slate-500">Yeni turların puan/yorum bilgisi boş başlar; yorumlar gerçek olmadan eklenmez. Fotoğraf yüklenmezse kategori görseli/çizim kullanılır.</p>
    </form>
  );
}
