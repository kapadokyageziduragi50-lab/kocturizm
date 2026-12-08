import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/ui";
import { resetGroupPhoto, uploadGroupPhoto } from "@/lib/admin-images";
import { requirePerm } from "@/lib/auth";
import { groups } from "@/data/tours";
import { getGroupPhoto } from "@/lib/site-settings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ana Sayfa Görselleri", robots: { index: false, follow: false } };

export default async function ImagesPage({ searchParams }: PageProps<"/yonetim/gorseller">) {
  await requirePerm("icerik");
  const sp = await searchParams;
  return (
    <>
      <PageTitle title="Ana Sayfa Görselleri" sub="Yurt içi, yurt dışı, otobüs kiralama ve uçak bileti kart/başlık görselleri (JPG, PNG, WebP; en çok 8 MB)" />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Kaydedildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <div className="grid gap-5 md:grid-cols-2">
        {groups.map((g) => {
          const ph = getGroupPhoto(g.id);
          return (
            <Card key={g.id} title={g.name}>
              <div className="space-y-3 p-5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {ph ? <img src={ph.src} alt={`${g.name} mevcut görseli`} className="h-40 w-full rounded-xl object-cover" /> : <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">Çizim kullanılıyor.</p>}
                <form action={uploadGroupPhoto} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="group" value={g.id} />
                  <label htmlFor={`f-${g.id}`} className="sr-only">{g.name} görseli</label>
                  <input id={`f-${g.id}`} name="file" type="file" accept="image/*" required className="min-w-0 flex-1 text-sm" />
                  <button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Yükle</button>
                </form>
                <form action={resetGroupPhoto}><input type="hidden" name="group" value={g.id} /><button className="text-sm font-semibold text-slate-600 underline">Varsayılana dön</button></form>
              </div>
            </Card>);
        })}
      </div>
    </>
  );
}
