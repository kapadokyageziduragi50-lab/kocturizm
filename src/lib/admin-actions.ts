"use server";

import { revalidatePath } from "next/cache";
import { MAX_PHOTOS_PER_TOUR, removeUploadedPhoto, saveUploadedPhoto } from "./uploads";
import { after } from "next/server";
import { headers } from "next/headers";
import { clientIpFrom } from "./client-ip";
import { redirect } from "next/navigation";
import { clearFailures, endAdminSession, envAdminName, getAdmin, hashPassword, isBlocked, recordFailure, requirePerm, safeEqual, startAdminSession } from "./auth";
import { audit } from "./audit";
import { one, run } from "./db";
import { syncReservation } from "./sheets";
import { consumeTotp, getTotpSecret } from "./admin-2fa";
import { categories, standardCancellation, type CategoryId, type RawTour, type Transport } from "@/data/tours";
import { deleteRawTour, getRawTour, saveRawTour, setTourActive } from "./tour-store";

export async function adminLogin(formData: FormData) {
  const user = String(formData.get("username") ?? "").trim().toLowerCase().slice(0, 60);
  const pw = String(formData.get("password") ?? "").slice(0, 200);
  // Kilit herkese ortak değildir: IP başına 6 deneme / 15 dk; ayrıca hesap başına 50 / saat (dağıtık denemelere karşı)
  const KEY = `admin-ip:${clientIpFrom((await headers()).get("x-forwarded-for"))}`, USERKEY = `admin-user:${user}`;
  if (isBlocked(KEY, 6, 15 * 60_000) || isBlocked(USERKEY, 50, 60 * 60_000)) redirect("/yonetim?hata=1");
  const failed = () => { recordFailure(KEY); recordFailure(USERKEY); };
  let ok = false;
  const envPw = process.env.ADMIN_PASSWORD;
  if (user === envAdminName() && envPw) ok = safeEqual(pw, envPw);
  else {
    const u = one<{ pass_hash: string; salt: string; active: number }>("SELECT pass_hash, salt, active FROM admin_users WHERE username = ?", user);
    ok = u ? !!u.active && safeEqual(hashPassword(pw, u.salt), u.pass_hash) : (hashPassword(pw, "x"), false);
  }
  if (!ok) { failed(); audit(user || "?", "giris.hatali"); redirect("/yonetim?hata=1"); }
  const secret = getTotpSecret(user);
  if (secret && !consumeTotp(user, secret, String(formData.get("code") ?? ""))) { failed(); audit(user, "giris.2fa-hatali"); redirect("/yonetim?hata=1"); }
  clearFailures(KEY);
  clearFailures(USERKEY);
  await startAdminSession(user);
  audit(user, "giris");
  redirect("/yonetim");
}

export async function adminLogout() {
  const a = await getAdmin();
  if (a) audit(a.username, "cikis");
  await endAdminSession();
  redirect("/yonetim");
}

export async function setReservationStatus(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const status = String(formData.get("status"));
  const payment = String(formData.get("payment"));
  const id = Number(formData.get("id"));
  if (!["beklemede", "onaylandi", "iptal"].includes(status) || !["bekliyor", "odendi", "iade"].includes(payment) || !Number.isInteger(id)) return;
  run("UPDATE reservations SET status = ?, payment_status = ?, paid_at = CASE WHEN ? = 'odendi' AND paid_at IS NULL THEN CURRENT_TIMESTAMP ELSE paid_at END WHERE id = ?", status, payment, payment, id);
  const row = one<{ code: string }>("SELECT code FROM reservations WHERE id = ?", id);
  if (row) { audit(a.username, "rezervasyon.durum", row.code, `${status} / ${payment}`); after(() => syncReservation(row.code)); }
  revalidatePath("/yonetim", "layout");
  revalidatePath("/admin/yolcular");
}

export async function resyncReservation(formData: FormData) {
  await requirePerm("rezervasyon.yaz");
  const code = String(formData.get("code") ?? "");
  if (/^NK[0-9A-F]{14}$/.test(code)) await syncReservation(code);
  revalidatePath("/yonetim");
  revalidatePath("/admin/yolcular");
}

// ---- Tur yönetimi ----
const lines = (v: FormDataEntryValue | null, max = 40) => String(v ?? "").split("\n").map((s) => s.trim()).filter(Boolean).slice(0, max);
const text = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const int = (v: FormDataEntryValue | null) => Math.floor(Number(String(v ?? "").replace(/\D/g, "")));
const validDay = (s: string) => { const m = /^(\d{2})-(\d{2})$/.exec(s); if (!m) return false; const d = new Date(2024, Number(m[1]) - 1, Number(m[2])); return d.getMonth() === Number(m[1]) - 1 && d.getDate() === Number(m[2]); };

export async function saveTour(formData: FormData) {
  const adm = await requirePerm("tur.yaz");
  const mode = formData.get("mode") === "new" ? "new" : "edit";
  const back = (err: string) => redirect(`${mode === "new" ? "/yonetim/turlar/yeni" : `/yonetim/turlar/${encodeURIComponent(text(formData.get("slug"), 120))}`}?hata=${encodeURIComponent(err)}`);
  const slug = text(formData.get("slug"), 120).toLowerCase();
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) return back("Adres (slug) yalnızca küçük harf, rakam ve tire içermelidir.");
  const prev = getRawTour(slug);
  if (mode === "new" && prev) return back("Bu adresle bir tur zaten var.");
  if (mode === "edit" && !prev) return back("Tur bulunamadı.");
  const title = text(formData.get("title"), 160), summary = text(formData.get("summary"), 400);
  if (title.length < 5 || summary.length < 10) return back("Başlık ve özet doldurulmalıdır.");
  const category = String(formData.get("category"));
  if (!categories.some((c) => c.id === category)) return back("Kategori seçin.");
  const transport = String(formData.get("transport"));
  if (!["ucak", "otobus", "karma"].includes(transport)) return back("Ulaşım tipi seçin.");
  const nights = int(formData.get("nights")), price = int(formData.get("price")), oldPrice = int(formData.get("oldPrice"));
  const childPercent = int(formData.get("childPercent")), minPeople = int(formData.get("minPeople")), maxPeople = int(formData.get("maxPeople")), capacity = int(formData.get("capacity"));
  if (childPercent && (childPercent < 1 || childPercent > 100)) return back("Çocuk fiyatı yüzdesi 1-100 arasında olmalıdır.");
  if (!(nights >= 0 && nights <= 30)) return back("Gece sayısı 0-30 olmalıdır.");
  if (!(price >= 100 && price <= 5_000_000)) return back("Fiyat geçerli değil.");
  if (oldPrice && oldPrice <= price) return back("Eski fiyat, güncel fiyattan yüksek olmalıdır (indirim yoksa boş bırakın).");
  if (!(minPeople >= 1 && maxPeople >= minPeople && maxPeople <= 200)) return back("Kişi sayıları tutarsız.");
  const departureDays = String(formData.get("departureDays") ?? "").split(/[\s,;]+/).filter(Boolean);
  const weeklyRaw = String(formData.get("weeklyDay") ?? "");
  const weeklyDay = weeklyRaw !== "" && Number.isInteger(Number(weeklyRaw)) && Number(weeklyRaw) >= 0 && Number(weeklyRaw) <= 6 ? Number(weeklyRaw) : undefined;
  if ((departureDays.length === 0 && weeklyDay === undefined) || !departureDays.every(validDay)) return back("Hareket günleri AA-GG biçiminde olmalıdır (örn. 05-14, 06-11) veya haftalık sefer günü seçilmelidir.");
  const itinerary = lines(formData.get("itinerary"), 30).map((l, i) => { const [t, ...d] = l.split("|"); return { day: i + 1, title: t.trim().slice(0, 120), description: d.join("|").trim().slice(0, 5000) }; });
  // Fotoğraflar: kaldırılanları çıkar, yenileri dönüştürüp ekle
  const removed = new Set(formData.getAll("removePhoto").map(String));
  const photos = (prev?.raw.photos ?? []).filter((n) => !removed.has(n));
  const files = formData.getAll("newPhotos").filter((f): f is File => f instanceof File && f.size > 0);
  if (photos.length + files.length > MAX_PHOTOS_PER_TOUR) return back(`Bir tura en fazla ${MAX_PHOTOS_PER_TOUR} fotoğraf eklenebilir.`);
  const added: string[] = [];
  try { for (const f of files) added.push(await saveUploadedPhoto(f)); }
  catch (e) { added.forEach(removeUploadedPhoto); return back(e instanceof Error ? e.message : "Fotoğraf yüklenemedi."); }
  const raw: RawTour = {
    slug, title, summary, category: category as CategoryId, transport: transport as Transport,
    destination: text(formData.get("destination"), 120), region: text(formData.get("region"), 80), ...(text(formData.get("badge"), 30) ? { badge: text(formData.get("badge"), 30) } : {}), ...(text(formData.get("country"), 60) ? { country: text(formData.get("country"), 60) } : {}), departureCity: text(formData.get("departureCity"), 60),
    nights, days: nights + 1, price, ...(oldPrice ? { oldPrice } : {}), departureDays, minPeople, maxPeople, ...(capacity ? { capacity } : {}), ...(childPercent ? { childPercent } : {}), ...(String(formData.get("priceUnit") ?? "").trim() ? { priceUnit: String(formData.get("priceUnit")).trim().slice(0, 40) } : {}),
    rating: prev?.raw.rating ?? 0, reviewCount: prev?.raw.reviewCount ?? 0,
    highlights: lines(formData.get("highlights"), 12), itinerary, included: lines(formData.get("included")), excluded: lines(formData.get("excluded")),
    hotel: text(formData.get("hotel"), 200), cancellationPolicy: text(formData.get("cancellationPolicy"), 1200) || standardCancellation,
    ...((text(formData.get("tourCode"), 30) || prev?.raw.tourCode) ? { tourCode: text(formData.get("tourCode"), 30) || prev?.raw.tourCode } : {}),
    ...(weeklyDay !== undefined ? { weeklyDay } : {}),
    ...(prev?.raw.hideBaggage ? { hideBaggage: true } : {}),
    ...(prev?.raw.hideLodging ? { hideLodging: true } : {}),
    ...(prev?.raw.boardingNote ? { boardingNote: prev.raw.boardingNote } : {}),
    ...(prev?.raw.boardingLinks ? { boardingLinks: prev.raw.boardingLinks } : {}),
    ...(prev?.raw.durationText ? { durationText: prev.raw.durationText } : {}),
    ...(prev?.raw.programNote ? { programNote: prev.raw.programNote } : {}),
    ...(prev?.raw.extraCategories?.length ? { extraCategories: prev.raw.extraCategories } : {}),
    ...(prev?.raw.extraInfo ? { extraInfo: prev.raw.extraInfo } : {}),
    ...(prev?.raw.boardingAfterProgram ? { boardingAfterProgram: true } : {}),
    ...(prev?.raw.priceFrom ? { priceFrom: true } : {}),
    ...(prev?.raw.hideFaq ? { hideFaq: true } : {}),
    ...(prev?.raw.hideContract ? { hideContract: true } : {}),
    ...(prev?.raw.hideBoardingIntro ? { hideBoardingIntro: true } : {}),
    ...(prev?.raw.highlightsAfterProgram ? { highlightsAfterProgram: true } : {}),
    ...(prev?.raw.highlightsTitle ? { highlightsTitle: prev.raw.highlightsTitle } : {}),
    ...(prev?.raw.highlightIcon ? { highlightIcon: prev.raw.highlightIcon } : {}),
    ...(prev?.raw.cancellationTiers?.length ? { cancellationTiers: prev.raw.cancellationTiers } : {}),
    ...(prev?.raw.cancelRule ? { cancelRule: prev.raw.cancelRule } : {}),
    ...(prev?.raw.importantNotice?.length ? { importantNotice: prev.raw.importantNotice } : {}),
    ...(prev?.raw.importantNoticeTone ? { importantNoticeTone: prev.raw.importantNoticeTone } : {}),
    ...(prev?.raw.boardingTitle ? { boardingTitle: prev.raw.boardingTitle } : {}),
    ...(prev?.raw.lodgingTitle ? { lodgingTitle: prev.raw.lodgingTitle } : {}),
    ...(prev?.raw.hideHotelText ? { hideHotelText: true } : {}),
    ...(prev?.raw.hideCapacity ? { hideCapacity: true } : {}),
    ...(prev?.raw.cityOnly ? { cityOnly: true } : {}),
    ...(prev?.raw.priceEur ? { priceEur: prev.raw.priceEur } : {}),
    ...(prev?.raw.hotelOptions ? { hotelOptions: prev.raw.hotelOptions } : {}),
    ...(prev?.raw.departureLabel ? { departureLabel: prev.raw.departureLabel } : {}),
    ...(prev?.raw.routeUrl ? { routeUrl: prev.raw.routeUrl } : {}),
    ...(prev?.raw.routeStops ? { routeStops: prev.raw.routeStops } : {}),
    ...(prev?.raw.extraPackage ? { extraPackage: prev.raw.extraPackage } : {}),
    ...(prev?.raw.seoTitle ? { seoTitle: prev.raw.seoTitle } : {}),
    ...(prev?.raw.seoDescription ? { seoDescription: prev.raw.seoDescription } : {}),
    ...(prev?.raw.seoKeywords?.length ? { seoKeywords: prev.raw.seoKeywords } : {}),
    ...(prev?.raw.importantNoticeTitle ? { importantNoticeTitle: prev.raw.importantNoticeTitle } : {}),
    ...(prev?.raw.importantNoticeAfterDates ? { importantNoticeAfterDates: true } : {}),
    ...(prev?.raw.importantNoticeIcons?.length ? { importantNoticeIcons: prev.raw.importantNoticeIcons } : {}),
    ...(prev?.raw.programTitle ? { programTitle: prev.raw.programTitle } : {}),
    ...(prev?.raw.cancelNoticeDays ? { cancelNoticeDays: prev.raw.cancelNoticeDays } : {}),
    ...(prev?.raw.boardingPoints?.length ? { boardingPoints: prev.raw.boardingPoints } : {}),
    ...(prev?.raw.childAges ? { childAges: prev.raw.childAges } : {}),
    ...(photos.length + added.length ? { photos: [...photos, ...added] } : {}),
    ...(text(formData.get("documents"), 500) ? { documents: text(formData.get("documents"), 500) } : {}),
  };
  if (!raw.destination || !raw.departureCity || !raw.hotel) return back("Destinasyon, kalkış şehri ve konaklama doldurulmalıdır.");
  if (raw.itinerary.length === 0 || raw.included.length === 0) return back("Program ve fiyata dahil hizmetler boş olamaz.");
  saveRawTour(raw, formData.get("active") === "on");
  removed.forEach((n) => { if (prev?.raw.photos?.includes(n)) removeUploadedPhoto(n); });
  audit(adm.username, mode === "new" ? "tur.ekle" : "tur.duzenle", slug);
  revalidatePath("/", "layout");
  redirect("/yonetim/turlar?kaydedildi=1");
}

export async function toggleTour(formData: FormData) {
  const adm = await requirePerm("tur.yaz");
  const slug = text(formData.get("slug"), 120);
  audit(adm.username, "tur.yayin", slug, formData.get("active") === "1" ? "yayında" : "pasif");
  setTourActive(slug, formData.get("active") === "1");
  revalidatePath("/", "layout");
}

export async function removeTour(formData: FormData) {
  const adm = await requirePerm("tur.yaz");
  const slug = text(formData.get("slug"), 120);
  audit(adm.username, "tur.sil", slug);
  const n = one<{ n: number }>("SELECT COUNT(*) AS n FROM reservations WHERE tour_slug = ?", slug)?.n ?? 0;
  if (n > 0) { setTourActive(slug, false); redirect("/yonetim/turlar?hata=" + encodeURIComponent("Rezervasyonu olan tur silinemez; sitede gizlendi (pasif).")); }
  getRawTour(slug)?.raw.photos?.forEach(removeUploadedPhoto);
  deleteRawTour(slug);
  revalidatePath("/", "layout");
  redirect("/yonetim/turlar?kaydedildi=1");
}
