"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { one, run } from "./db";
import { getRawTour } from "./tour-store";

const isoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s).getTime());
const refresh = (slug: string) => { revalidatePath("/yonetim/kontenjan"); revalidatePath("/yonetim/operasyon"); revalidatePath(`/turlar/${slug}`); revalidatePath("/turlar"); };

/** Hareketin kontenjanını ve satışa açık/kapalı durumunu kaydeder. Boş kontenjan = tur varsayılanı. */
export async function saveDeparture(formData: FormData) {
  const a = await requirePerm("tur.yaz");
  const slug = String(formData.get("slug") ?? ""), date = String(formData.get("date") ?? "");
  if (!getRawTour(slug) || !isoDate(date)) return;
  const capRaw = String(formData.get("capacity") ?? "").trim();
  const cap = capRaw === "" ? null : Math.floor(Number(capRaw));
  if (cap !== null && !(cap >= 0 && cap <= 500)) redirect("/yonetim/kontenjan?hata=" + encodeURIComponent("Kontenjan 0-500 arası olmalı."));
  const closed = formData.get("closed") === "on" ? 1 : 0;
  const extra = one<{ extra: number }>("SELECT extra FROM departure_overrides WHERE tour_slug = ? AND date = ?", slug, date)?.extra ?? 0;
  run("INSERT INTO departure_overrides (tour_slug, date, capacity, closed, extra) VALUES (?,?,?,?,?) ON CONFLICT(tour_slug, date) DO UPDATE SET capacity = excluded.capacity, closed = excluded.closed", slug, date, cap, closed, extra);
  audit(a.username, "kontenjan.guncelle", `${slug} ${date}`, `kontenjan ${cap ?? "varsayılan"}, ${closed ? "satışa kapalı" : "satışa açık"}`);
  refresh(slug);
}

/** Tura elle ek hareket tarihi ekler. */
export async function addDeparture(formData: FormData) {
  const a = await requirePerm("tur.yaz");
  const slug = String(formData.get("slug") ?? ""), date = String(formData.get("date") ?? "");
  const back = (e: string) => redirect("/yonetim/kontenjan?hata=" + encodeURIComponent(e));
  if (!getRawTour(slug)) return back("Tur bulunamadı.");
  if (!isoDate(date)) return back("Tarih geçersiz.");
  if (date < new Date().toISOString().slice(0, 10)) return back("Geçmiş bir tarih eklenemez.");
  run("INSERT INTO departure_overrides (tour_slug, date, capacity, closed, extra) VALUES (?,?,NULL,0,1) ON CONFLICT(tour_slug, date) DO UPDATE SET extra = 1, closed = 0", slug, date);
  audit(a.username, "kontenjan.tarih-ekle", `${slug} ${date}`);
  refresh(slug);
  redirect("/yonetim/kontenjan?eklendi=1");
}

/** Elle eklenen tarihi kaldırır (rezervasyon varsa kaldırılmaz, kapatılması gerekir). */
export async function removeDeparture(formData: FormData) {
  const a = await requirePerm("tur.yaz");
  const slug = String(formData.get("slug") ?? ""), date = String(formData.get("date") ?? "");
  const booked = one<{ n: number }>("SELECT COUNT(*) AS n FROM reservations WHERE tour_slug = ? AND departure = ? AND status != 'iptal'", slug, date)?.n ?? 0;
  if (booked > 0) redirect("/yonetim/kontenjan?hata=" + encodeURIComponent("Bu tarihte rezervasyon var; silmek yerine satışa kapatın."));
  run("DELETE FROM departure_overrides WHERE tour_slug = ? AND date = ? AND extra = 1", slug, date);
  audit(a.username, "kontenjan.tarih-sil", `${slug} ${date}`);
  refresh(slug);
}
