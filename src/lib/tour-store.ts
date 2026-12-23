import { hydrate, removedTourSlugs, seedTours, type CategoryId, type RawTour, type Tour } from "@/data/tours";
import { createHash } from "node:crypto";
import { all, one, run, db } from "./db";

type Row = { slug: string; data: string; active: number; sort: number };
let seeded = false;

function ensureSeeded() {
  if (seeded) return;
  const n = one<{ n: number }>("SELECT COUNT(*) AS n FROM tours")?.n ?? 0;
  if (n === 0) {
    const d = db();
    d.exec("BEGIN");
    try { seedTours.forEach((t, i) => run("INSERT OR IGNORE INTO tours (slug, data, active, sort) VALUES (?,?,1,?)", t.slug, JSON.stringify(t), i)); d.exec("COMMIT"); }
    catch (e) { d.exec("ROLLBACK"); throw e; }
  }
  migrateRentalTicket();
  syncSeedTours();
  migrateRentalCodes();
  assignCodes();
  seeded = true;
}

/**
 * Koddaki (src/data/tours.ts) tur tanımlarını veritabanıyla eşitler — kodla çalışan ekip için:
 * - Veritabanında olmayan yeni tur eklenir.
 * - Koddaki tur tanımı son eşitlemeden beri değiştiyse veritabanındaki kayıt koddan güncellenir
 *   (tur kodu ve yüklenen fotoğraflar korunur). Değişmediyse panelden yapılan düzenlemelere dokunulmaz.
 * - Panelden silinen tur, tanımı değişmedikçe geri gelmez.
 * İlk çalışmada mevcut kayıtlar yalnızca işaretlenir (üzerine yazılmaz).
 */
function syncSeedTours() {
  // Bir kereye mahsus: kaldırılıp sonradan koda geri eklenen turların eşitleme işareti temizlenir ki yeniden eklensin.
  if (!one("SELECT 1 FROM settings WHERE key = 'seedfix_geri_ekleme'")) {
    for (const t of seedTours) if (!one("SELECT 1 FROM tours WHERE slug = ?", t.slug)) run("DELETE FROM settings WHERE key = ?", "seedhash:" + t.slug);
    run("INSERT OR REPLACE INTO settings (key, value) VALUES ('seedfix_geri_ekleme', '1')");
  }
  for (const slug of removedTourSlugs) {
    run("DELETE FROM settings WHERE key = ?", "seedhash:" + slug);
    if (!one("SELECT 1 FROM tours WHERE slug = ?", slug)) continue;
    if (one("SELECT 1 FROM reservations WHERE tour_slug = ?", slug)) run("UPDATE tours SET active = 0 WHERE slug = ?", slug);
    else run("DELETE FROM tours WHERE slug = ?", slug);
  }
  seedTours.forEach((t, i) => run("UPDATE tours SET sort = ? WHERE slug = ? AND sort != ?", i, t.slug, i));
  for (const [i, t] of seedTours.entries()) {
    const key = "seedhash:" + t.slug;
    const hash = createHash("sha1").update(JSON.stringify(t)).digest("hex");
    const prev = one<{ value: string }>("SELECT value FROM settings WHERE key = ?", key)?.value;
    if (prev === hash) continue;
    const row = one<Row>("SELECT * FROM tours WHERE slug = ?", t.slug);
    if (!row) { if (prev === undefined) run("INSERT INTO tours (slug, data, active, sort) VALUES (?,?,1,?)", t.slug, JSON.stringify(t), i); }
    else if (prev !== undefined) {
      const old = JSON.parse(row.data) as RawTour;
      const merged: RawTour = { ...t, ...(old.tourCode ? { tourCode: old.tourCode } : {}), ...(old.photos ? { photos: old.photos } : {}) };
      run("UPDATE tours SET data = ? WHERE slug = ?", JSON.stringify(merged), t.slug);
    }
    run("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)", key, hash);
  }
}

/** Eski "gemi"/"Kıbrıs" örnek turlarını kaldırır (rezervasyonlu olanlar pasife alınır), Otobüs Kiralama ve Uçak Bileti örneklerini ekler. Bir kez çalışır. */
function migrateRentalTicket() {
  if (one("SELECT 1 FROM settings WHERE key = 'migr_kiralama_bilet'")) return;
  for (const r of all<Row>("SELECT * FROM tours")) {
    const cat = (JSON.parse(r.data) as { category: string }).category;
    if (cat !== "gemi" && cat !== "kibris") continue;
    if (one("SELECT 1 FROM reservations WHERE tour_slug = ?", r.slug)) run("UPDATE tours SET active = 0 WHERE slug = ?", r.slug);
    else run("DELETE FROM tours WHERE slug = ?", r.slug);
  }
  let sort = (one<{ m: number | null }>("SELECT MAX(sort) AS m FROM tours")?.m ?? 0) + 1;
  for (const t of seedTours) if (t.category === "kiralama" || t.category === "bilet") run("INSERT OR IGNORE INTO tours (slug, data, active, sort) VALUES (?,?,1,?)", t.slug, JSON.stringify(t), sort++);
  run("INSERT OR IGNORE INTO settings (key, value) VALUES ('migr_kiralama_bilet', '1')");
}

export interface DepartureOverride { tour_slug: string; date: string; capacity: number | null; closed: number; extra: number }
export const getOverrides = (slug?: string) => slug ? all<DepartureOverride>("SELECT * FROM departure_overrides WHERE tour_slug = ?", slug) : all<DepartureOverride>("SELECT * FROM departure_overrides");

/** Yönetimde eklenen ek tarihleri ekler, kapatılan tarihleri satıştan düşürür. */
function withOverrides(t: Tour, ov: DepartureOverride[]): Tour {
  const mine = ov.filter((o) => o.tour_slug === t.slug);
  if (!mine.length) return t;
  const today = new Date().toISOString().slice(0, 10);
  const set = new Set(t.departures);
  for (const o of mine) { if (o.extra && o.date >= today) set.add(o.date); if (o.closed) set.delete(o.date); }
  return { ...t, departures: [...set].sort() };
}

export interface AdminTour { raw: RawTour; tour: Tour; active: boolean }

/** Yönetim paneli için: pasif turlar dahil. */
export function listAdminTours(): AdminTour[] {
  ensureSeeded();
  const ov = getOverrides();
  return all<Row>("SELECT * FROM tours ORDER BY sort, rowid").map((r) => { const raw = JSON.parse(r.data) as RawTour; return { raw, tour: withOverrides(hydrate(raw), ov), active: !!r.active }; });
}
export const getRawTour = (slug: string) => { ensureSeeded(); const r = one<Row>("SELECT * FROM tours WHERE slug = ?", slug); return r ? { raw: JSON.parse(r.data) as RawTour, active: !!r.active } : undefined; };

/** Tur kodu öneki ve ilk numara çıkış şehrine göre: Nevşehir çıkışlılar Nev-50…, Kayseri çıkışlılar Kay-50…; diğerleri Niğkoç-101… */
const codeSeries = (city?: string, category?: string): [string, number] => category === "kiralama" ? ["Niğde Bus ", 50] : (city === "Nevşehir" ? ["Nev-", 50] : city === "Kayseri" ? ["Kay-", 50] : ["Niğkoç-", 101]);
const codeNum = (c?: string) => { const m = /(\d+)\s*$/.exec(c ?? ""); return m ? Number(m[1]) : 0; };
/** Sıradaki boş tur kodu: aynı önekteki en büyük sayının bir fazlası (serinin ilk numarasından az olmaz). */
function nextTourCode(city?: string, category?: string): string {
  const [prefix, first] = codeSeries(city, category);
  let max = first - 1;
  for (const r of all<Row>("SELECT data FROM tours")) {
    const c = (JSON.parse(r.data) as RawTour).tourCode;
    if (c?.toLowerCase().startsWith(prefix.toLowerCase())) max = Math.max(max, codeNum(c));
  }
  return prefix + (max + 1);
}
/** Otobüs kiralama turlarının kodunu bir kereye mahsus "Niğde Bus 50, 51…" serisine alır. */
function migrateRentalCodes() {
  if (one("SELECT 1 FROM settings WHERE key = 'migr_kiralama_kod'")) return;
  let n = 50;
  for (const r of all<Row>("SELECT * FROM tours ORDER BY sort, rowid")) {
    const raw = JSON.parse(r.data) as RawTour;
    if (raw.category !== "kiralama") continue;
    raw.tourCode = "Niğde Bus " + n++;
    run("UPDATE tours SET data = ? WHERE slug = ?", JSON.stringify(raw), r.slug);
  }
  run("INSERT OR IGNORE INTO settings (key, value) VALUES ('migr_kiralama_kod', '1')");
}
/** Kodu olmayan (veya başka bir turla çakışan) turlara kod verir. */
function assignCodes() {
  const seen = new Set<string>();
  for (const r of all<Row & { rowid: number }>("SELECT rowid, * FROM tours ORDER BY sort, rowid")) {
    const raw = JSON.parse(r.data) as RawTour;
    const key = raw.tourCode?.toLowerCase();
    if (raw.tourCode && !seen.has(key!)) { seen.add(key!); continue; }
    raw.tourCode = nextTourCode(raw.departureCity, raw.category);
    seen.add(raw.tourCode.toLowerCase());
    run("UPDATE tours SET data = ? WHERE slug = ?", JSON.stringify(raw), r.slug);
  }
}

export function saveRawTour(raw: RawTour, active: boolean) {
  ensureSeeded();
  // Kod boşsa veya başka bir turda varsa (örn. kopyalama) yenisi verilir
  const clash = raw.tourCode ? all<Row>("SELECT data FROM tours WHERE slug != ?", raw.slug).some((r) => (JSON.parse(r.data) as RawTour).tourCode?.toLowerCase() === raw.tourCode!.toLowerCase()) : false;
  if (!raw.tourCode || clash) raw = { ...raw, tourCode: nextTourCode(raw.departureCity, raw.category) };
  const exists = one("SELECT slug FROM tours WHERE slug = ?", raw.slug);
  if (exists) run("UPDATE tours SET data = ?, active = ? WHERE slug = ?", JSON.stringify(raw), active ? 1 : 0, raw.slug);
  else run("INSERT INTO tours (slug, data, active, sort) VALUES (?,?,?,?)", raw.slug, JSON.stringify(raw), active ? 1 : 0, (one<{ m: number | null }>("SELECT MAX(sort) AS m FROM tours")?.m ?? 0) + 1);
}
export const setTourActive = (slug: string, active: boolean) => { ensureSeeded(); run("UPDATE tours SET active = ? WHERE slug = ?", active ? 1 : 0, slug); };
export const deleteRawTour = (slug: string) => { ensureSeeded(); run("DELETE FROM tours WHERE slug = ?", slug); };

/** Sitede gösterilen (aktif) turlar. */
export const getTours = (): Tour[] => listAdminTours().filter((t) => t.active).map((t) => t.tour);
export const getTourBySlug = (slug: string) => getTours().find((t) => t.slug === slug);
export const getToursByCategory = (c: CategoryId) => getTours().filter((t) => !t.cityOnly && (t.category === c || t.extraCategories?.includes(c)));
export const getRelatedTours = (t: Tour) => getTours().filter((x) => x.slug !== t.slug && !x.cityOnly && x.category === t.category).slice(0, 3);
export const allSlugs = () => getTours().map((t) => t.slug);
