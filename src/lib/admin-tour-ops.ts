"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { getRawTour, listAdminTours, saveRawTour } from "./tour-store";

const back = (q: string) => redirect(`/yonetim/turlar?${q}`);

/** Turu pasif taslak olarak kopyalar (görseller paylaşılmasın diye kopyaya taşınmaz). */
export async function duplicateTour(formData: FormData) {
  const a = await requirePerm("tur.yaz");
  const slug = String(formData.get("slug") ?? "");
  const src = getRawTour(slug);
  if (!src) return back("hata=" + encodeURIComponent("Tur bulunamadı."));
  let n = 2, ns = `${slug}-kopya`;
  while (getRawTour(ns)) ns = `${slug}-kopya-${n++}`;
  saveRawTour({ ...src.raw, slug: ns, title: `${src.raw.title} (Kopya)`, photos: undefined }, false);
  audit(a.username, "tur.kopyala", slug, ns);
  revalidatePath("/yonetim/turlar");
  redirect(`/yonetim/turlar/${ns}`);
}

/** Seçili kapsamdaki tüm turların fiyatını (ve varsa eski fiyatı) yüzde ile değiştirir. */
export async function bulkPrice(formData: FormData) {
  const a = await requirePerm("tur.yaz");
  const pct = Number(String(formData.get("pct") ?? "").replace(",", "."));
  const scope = String(formData.get("scope") ?? "all");
  if (!Number.isFinite(pct) || pct === 0 || Math.abs(pct) > 50) return back("hata=" + encodeURIComponent("Yüzde -50 ile +50 arasında, 0'dan farklı olmalı."));
  if (formData.get("onay") !== "on") return back("hata=" + encodeURIComponent("Toplu fiyat değişikliği için onay kutusunu işaretleyin."));
  const round = (v: number) => Math.max(10, Math.round((v * (1 + pct / 100)) / 10) * 10);
  let n = 0;
  for (const { raw, active } of listAdminTours()) {
    if (scope !== "all" && raw.category !== scope) continue;
    saveRawTour({ ...raw, price: round(raw.price), ...(raw.oldPrice ? { oldPrice: round(raw.oldPrice) } : {}) }, active);
    n++;
  }
  audit(a.username, "tur.toplu-fiyat", scope, `%${pct} · ${n} tur`);
  revalidatePath("/", "layout");
  redirect(`/yonetim/turlar?kaydedildi=1&guncellenen=${n}`);
}
