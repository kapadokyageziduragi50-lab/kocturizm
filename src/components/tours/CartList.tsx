"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import type { Tour } from "@/data/tours";
import { clearCart, removeFromCart, setCartPeople, useCart, type CartItem } from "@/lib/cart";
import { DEFAULT_CHILD_PERCENT } from "@/lib/pricing";
import { formatDate, formatPrice, tourPrice } from "@/lib/format";
import { actionButton } from "@/components/shared/styles";
import { TourImage } from "@/components/shared/TourImage";

/** Sepetim: tarayıcıda saklanan tur seçimleri. Rezervasyon (kimlik/ödeme) her tur için ayrı tamamlanır. */
export function CartList({ tours }: { tours: Tour[] }) {
  const items = useCart();
  const rows = items.map((i) => ({ i, t: tours.find((t) => t.slug === i.slug) })).filter((r): r is { i: CartItem; t: Tour } => !!r.t);
  if (!rows.length)
    return (
      <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-slate-600">
        <ShoppingCart className="mx-auto mb-3 size-10 text-slate-300" aria-hidden />
        <p>Sepetiniz boş. Bir tur sayfasında tarih ve kişi seçip <b>Sepete Ekle</b> düğmesini kullanın.</p>
        <Link href="/turlar" className={`${actionButton} mt-5 inline-flex`}>Turlara Göz At</Link>
      </div>
    );
  const weight = (i: CartItem, t: Tour) => i.people + ((i.children ?? 0) * (t.childPercent ?? DEFAULT_CHILD_PERCENT)) / 100;
  const total = rows.reduce((s, { i, t }) => s + t.price * weight(i, t), 0);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <ul className="space-y-4">
        {rows.map(({ i, t }) => {
          const valid = t.departures.includes(i.date);
          const max = Math.min(10, t.maxPeople);
          return (
            <li key={`${i.slug}-${i.date}`} className="flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm sm:flex-row">
              <TourImage category={t.category} label={t.title} slug={t.slug} className="h-36 w-full shrink-0 rounded-xl sm:h-28 sm:w-40" sizes="160px" />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Link href={`/turlar/${t.slug}`} className="line-clamp-2 font-bold text-navy hover:underline">{t.title}</Link>
                <p className="text-sm text-slate-600">{formatDate(i.date)} · {tourPrice(t)} / {t.priceUnit ?? "kişi başı"}{i.children ? ` · ${i.people} yetişkin, ${i.children} çocuk` : ""}</p>
                {!valid && <p role="alert" className="rounded-lg bg-amber-50 p-2 text-xs font-semibold text-amber-900">Bu tarih artık satışta değil. Tur sayfasından yeni bir tarih seçin.</p>}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2" role="group" aria-label="Yetişkin sayısı">
                    <button type="button" aria-label="Azalt" disabled={i.people <= 1} onClick={() => setCartPeople(i, i.people - 1)} className="inline-flex size-11 items-center justify-center rounded-full bg-slate-100 disabled:opacity-40"><Minus className="size-4" /></button>
                    <span className="min-w-8 text-center font-semibold" aria-live="polite">{i.people}</span>
                    <button type="button" aria-label="Artır" disabled={i.people + (i.children ?? 0) >= max} onClick={() => setCartPeople(i, i.people + 1)} className="inline-flex size-11 items-center justify-center rounded-full bg-slate-100 disabled:opacity-40"><Plus className="size-4" /></button>
                  </div>
                  <p className="text-lg font-extrabold text-action">{tourPrice(t, weight(i, t))}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {valid && <Link href={`/rezervasyon/${t.slug}?tarih=${i.date}&kisi=${i.people}${i.children ? `&cocuk=${i.children}` : ""}`} className={`${actionButton} h-11 px-5 text-sm`}>Rezervasyonu Tamamla</Link>}
                  <button type="button" onClick={() => removeFromCart(i)} className="inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"><Trash2 className="size-4" aria-hidden /> Kaldır</button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
      <aside className="h-fit space-y-3 rounded-2xl border bg-white p-5 shadow-sm lg:sticky lg:top-32">
        <h2 className="text-lg font-extrabold text-navy">Sepet Özeti</h2>
        <dl className="space-y-1 text-sm"><div className="flex justify-between"><dt className="text-slate-600">Ürün</dt><dd>{rows.length}</dd></div><div className="flex justify-between"><dt className="text-slate-600">Toplam kişi / adet</dt><dd>{rows.reduce((s, r) => s + r.i.people + (r.i.children ?? 0), 0)}</dd></div></dl>
        <div className="flex justify-between border-t pt-3"><span className="text-slate-600">Tahmini toplam (KDV dahil)</span><strong className="text-xl text-action">{formatPrice(total)}</strong></div>
        <p className="text-xs text-slate-500">Çocuk fiyatı, yolcu bilgileri ve ödeme her tur için rezervasyon adımında tamamlanır; kesin tutar orada hesaplanır. Sepet bu tarayıcıda saklanır ve kontenjan ayırmaz.</p>
        <button type="button" onClick={clearCart} className="text-sm font-semibold text-slate-600 underline">Sepeti temizle</button>
      </aside>
    </div>
  );
}
