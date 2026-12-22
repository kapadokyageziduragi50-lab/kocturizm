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
  // Sonradan eklenen hazır kampanyalar: her biri bir kez eklenir (panelden silinirse geri gelmez).
  for (const k of [{ key: "campaign_ege_added", slug: "ege-yaz-sezonu" }]) {
    if (one("SELECT 1 FROM settings WHERE key = ?", k.key)) continue;
    const seed = seedCampaigns.find((c) => c.slug === k.slug);
    if (seed) run("INSERT OR IGNORE INTO campaigns (slug, data, active, sort) VALUES (?,?,1,?)", seed.slug, JSON.stringify(seed), (one<{ m: number | null }>("SELECT MAX(sort) AS m FROM campaigns")?.m ?? 0) + 1);
    run("INSERT OR IGNORE INTO settings (key, value) VALUES (?, '1')", k.key);
  }
  // Kaldırılan kampanyalar: bir kez silinir (kampanyalar git ile taşınmadığından her iki bilgisayarda da uygulanır).
  for (const r of [{ key: "campaign_kapadokya_removed", slug: "kapadokya-erken-rezervasyon" }]) {
    if (one("SELECT 1 FROM settings WHERE key = ?", r.key)) continue;
    run("DELETE FROM campaigns WHERE slug = ?", r.slug);
    run("INSERT OR IGNORE INTO settings (key, value) VALUES (?, '1')", r.key);
  }
  // Tek seferlik içerik güncellemeleri (kampanyalar git ile taşınmadığından): kartın yeni hazır metni, yalnızca kart hâlâ önceki hazır
  // metinlerden birini taşıyorsa uygulanır; panelden yazılmış metne dokunulmaz.
  const updates: { key: string; slug: string; previous: string[]; fields: (keyof Campaign)[] }[] = [
    { key: "campaign_karadeniz_v5", slug: "karadeniz-yayla-sezonu", previous: ["Batum & Doğu Karadeniz Turu!"], fields: ["badgeGradient"] },
    { key: "campaign_karadeniz_v4", slug: "karadeniz-yayla-sezonu", previous: ["Batum & Doğu Karadeniz Turu!"], fields: ["conditions", "validUntil"] },
    { key: "campaign_karadeniz_v3", slug: "karadeniz-yayla-sezonu", previous: ["Doğu Karadeniz yaylaları: Ayder, Uzungöl, Sümela", "Batum & Doğu Karadeniz Turu!"], fields: ["title", "subtitle", "cta", "highlight", "bigTitle", "badge", "badgeGradient", "priceNote", "href"] },
    { key: "campaign_ege_v8", slug: "ege-yaz-sezonu", previous: ["Ege’nin maviliğine unutulmaz bir yolculuk!"], fields: ["href"] },
    { key: "campaign_ege_v7", slug: "ege-yaz-sezonu", previous: ["Ege’nin maviliğine unutulmaz bir yolculuk!"], fields: ["grad"] },
    { key: "campaign_ege_v6", slug: "ege-yaz-sezonu", previous: ["Ege’nin maviliğine unutulmaz bir yolculuk!"], fields: ["grad"] },
    { key: "campaign_ege_v5", slug: "ege-yaz-sezonu", previous: ["Ege’nin maviliğine unutulmaz bir yolculuk!"], fields: ["conditions"] },
    { key: "campaign_ege_v4", slug: "ege-yaz-sezonu", previous: ["Ege’nin maviliğine unutulmaz bir yolculuk!"], fields: ["badge", "badgeGradient", "badgeIcon"] },
    { key: "campaign_gap_v6", slug: "gap-kultur-rotasi", previous: ["Mezopotamya’nın büyüsünü keşfet!"], fields: ["href"] },
    { key: "campaign_gap_v5", slug: "gap-kultur-rotasi", previous: ["Mezopotamya’nın büyüsünü keşfet!"], fields: ["conditions"] },
    { key: "campaign_gap_v4", slug: "gap-kultur-rotasi", previous: ["GAP'ta Göbeklitepe'den Nemrut'a unutulmaz yolculuk", "Mezopotamya’nın büyüsünü keşfet!"], fields: ["title", "subtitle", "bigTitle", "badge", "badgeIcon"] },
  ];
  for (const u of updates) {
    if (one("SELECT 1 FROM settings WHERE key = ?", u.key)) continue;
    const row = one<{ data: string }>("SELECT data FROM campaigns WHERE slug = ?", u.slug);
    const seed = seedCampaigns.find((c) => c.slug === u.slug);
    if (row && seed) {
      const cur = JSON.parse(row.data) as Campaign;
      if (u.previous.includes(cur.title)) run("UPDATE campaigns SET data = ? WHERE slug = ?", JSON.stringify({ ...cur, ...Object.fromEntries(u.fields.map((f) => [f, seed[f]])) }), u.slug);
    }
    run("INSERT OR IGNORE INTO settings (key, value) VALUES (?, '1')", u.key);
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
/** Ana sayfa için en son onaylı (doğrulanmış) yorumlar. */
export const latestReviews = (limit = 3) => all<Review>("SELECT * FROM reviews WHERE status = 'yayinda' ORDER BY id DESC LIMIT ?", limit);
export const reviewFor = (code: string) => one<Review>("SELECT * FROM reviews WHERE code = ?", code);
void db;
