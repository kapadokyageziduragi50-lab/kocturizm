import { campaigns as seedCampaigns, type Campaign } from "@/data/campaigns";
import { all, db, one, run } from "./db";

// ---- Kampanyalar ----
type CampRow = { slug: string; data: string; active: number; sort: number };
let campSeeded = false;
function seedCamps() {
  if (campSeeded) return;
  if ((one<{ n: number }>("SELECT COUNT(*) AS n FROM campaigns")?.n ?? 0) === 0 && !one("SELECT 1 FROM settings WHERE key = 'campaigns_seeded'")) {
    seedCampaigns.forEach((c, i) => run("INSERT OR IGNORE INTO campaigns (slug, data, active, sort) VALUES (?,?,1,?)", c.slug, JSON.stringify(c), i));
    run("INSERT OR IGNORE INTO settings (key, value) VALUES ('campaigns_seeded', '1')");
  }
  // Tek seferlik içerik güncellemesi (kampanyalar git ile taşınmadığından): Kapadokya kartının yeni metni, panelden değiştirilmemişse uygulanır
  if (!one("SELECT 1 FROM settings WHERE key = 'campaign_kapadokya_v5'")) {
    const row = one<{ data: string }>("SELECT data FROM campaigns WHERE slug = 'kapadokya-erken-rezervasyon'");
    const seed = seedCampaigns.find((c) => c.slug === "kapadokya-erken-rezervasyon");
    if (row && seed) {
      const cur = JSON.parse(row.data) as Campaign;
      // Yalnızca önceki hazır metinlerden biri duruyorsa güncellenir (panelden yazılmış metne dokunulmaz)
      const previous = ["Kapadokya'da balon sezonu %11 indirimle başlıyor", "Kapadokya’da izlemek de senin, balona binmek de!"];
      const upd = { title: seed.title, subtitle: seed.subtitle, cta: seed.cta, highlight: seed.highlight, ...(cur.badge === "Erken Rezervasyon" ? { badge: seed.badge, badgeGradient: seed.badgeGradient } : {}) };
      if (previous.includes(cur.title) || cur.title === seed.title) run("UPDATE campaigns SET data = ? WHERE slug = ?", JSON.stringify({ ...cur, ...upd }), seed.slug);
    }
    run("INSERT OR IGNORE INTO settings (key, value) VALUES ('campaign_kapadokya_v5', '1')");
  }
  campSeeded = true;
}
export interface AdminCampaign { campaign: Campaign; active: boolean }
export function listAdminCampaigns(): AdminCampaign[] { seedCamps(); return all<CampRow>("SELECT * FROM campaigns ORDER BY sort, rowid").map((r) => ({ campaign: JSON.parse(r.data) as Campaign, active: !!r.active })); }
/** Sitede gösterilen (yayında ve süresi dolmamış) kampanyalar. */
export function getCampaigns(): Campaign[] { const today = new Date().toISOString().slice(0, 10); return listAdminCampaigns().filter((c) => c.active && (!c.campaign.validUntil || c.campaign.validUntil >= today)).map((c) => c.campaign); }
export const getCampaign = (slug: string) => listAdminCampaigns().find((c) => c.campaign.slug === slug);
export function saveCampaign(c: Campaign, active: boolean) {
  seedCamps();
  if (one("SELECT slug FROM campaigns WHERE slug = ?", c.slug)) run("UPDATE campaigns SET data = ?, active = ? WHERE slug = ?", JSON.stringify(c), active ? 1 : 0, c.slug);
  else run("INSERT INTO campaigns (slug, data, active, sort) VALUES (?,?,?,?)", c.slug, JSON.stringify(c), active ? 1 : 0, (one<{ m: number | null }>("SELECT MAX(sort) AS m FROM campaigns")?.m ?? 0) + 1);
}
export const deleteCampaign = (slug: string) => { seedCamps(); run("DELETE FROM campaigns WHERE slug = ?", slug); };

// ---- SSS ----
export interface Faq { id: number; q: string; a: string; sort: number }
const seedFaqs = [
  { q: "Rezervasyonumu nasıl yaparım?", a: "Tur sayfasından tarih ve kişi sayısını seçin, paket tur sözleşmesini onaylayın. Temsilcimiz sizinle iletişime geçerek ödemeyi tamamlar." },
  { q: "İptal edersem ücret iadesi alabilir miyim?", a: "Hareketten 30 gün ve öncesinde iptalde %90, 29-15 gün arası %60, 14-7 gün arası %30 iade yapılır. Ayrıntılar her tur sayfasındaki sözleşme bölümünde yer alır." },
  { q: "Fiyatlara neler dahil?", a: "Her turun sayfasında dahil ve hariç hizmetler ayrı ayrı listelenir. Zorunlu seyahat sigortası tüm turlarda fiyata dahildir." },
  { q: "Minimum katılımcı sayısına ulaşılmazsa ne olur?", a: "Tur, hareketten en geç 20 gün önce bildirilerek iptal edilir ve ödediğiniz ücret eksiksiz iade edilir." },
  { q: "Acentanız TÜRSAB üyesi mi?", a: "Evet, TÜRSAB belgeli acentayız. Belge bilgilerimiz sayfanın üst ve alt kısmında yer alır." },
];
export function getFaqs(): Faq[] {
  if (!one("SELECT 1 FROM settings WHERE key = 'faqs_seeded'")) {
    if ((one<{ n: number }>("SELECT COUNT(*) AS n FROM faqs")?.n ?? 0) === 0) seedFaqs.forEach((f, i) => run("INSERT INTO faqs (q, a, sort) VALUES (?,?,?)", f.q, f.a, i));
    run("INSERT OR IGNORE INTO settings (key, value) VALUES ('faqs_seeded', '1')");
  }
  return all<Faq>("SELECT * FROM faqs ORDER BY sort, id");
}

// ---- Yazılar (blog / kent rehberi / vize) ----
export const POST_KINDS = { blog: "Blog", rehber: "Kent Rehberi", vize: "Vize Bilgileri" } as const;
export type PostKind = keyof typeof POST_KINDS;
export interface Post { slug: string; kind: PostKind; title: string; summary: string; body: string; published: number; created_at: string; updated_at: string }
export const listPosts = (kind?: PostKind, includeDrafts = false) =>
  all<Post>(`SELECT * FROM posts WHERE (? = '' OR kind = ?) AND (? = 1 OR published = 1) ORDER BY created_at DESC`, kind ?? "", kind ?? "", includeDrafts ? 1 : 0);
export const getPost = (slug: string, includeDraft = false) => one<Post>(`SELECT * FROM posts WHERE slug = ? AND (? = 1 OR published = 1)`, slug, includeDraft ? 1 : 0);

// ---- Yorumlar ----
export interface Review { id: number; tour_slug: string; code: string; name: string; rating: number; body: string; status: "bekliyor" | "yayinda" | "red"; created_at: string }
export const tourReviews = (slug: string) => all<Review>("SELECT * FROM reviews WHERE tour_slug = ? AND status = 'yayinda' ORDER BY id DESC LIMIT 50", slug);
export const reviewStats = (slug: string) => { const r = one<{ n: number; avg: number | null }>("SELECT COUNT(*) AS n, AVG(rating) AS avg FROM reviews WHERE tour_slug = ? AND status = 'yayinda'", slug); return { count: r?.n ?? 0, avg: r?.avg ? Math.round(r.avg * 10) / 10 : 0 }; };
export const reviewFor = (code: string) => one<Review>("SELECT * FROM reviews WHERE code = ?", code);
void db;
