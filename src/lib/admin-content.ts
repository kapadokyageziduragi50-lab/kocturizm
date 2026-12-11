"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Campaign } from "@/data/campaigns";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { saveCampaign, deleteCampaign, getCampaign, POST_KINDS, type PostKind } from "./content-store";
import { one, run } from "./db";

const t = (f: FormData, k: string, max: number) => String(f.get(k) ?? "").replace(/\r/g, "").trim().slice(0, max);
const GRADS: Record<string, string> = { lacivert: "from-navy to-[#2a5cb8]", yesil: "from-emerald-700 to-teal-500", turuncu: "from-orange-700 to-amber-500", mor: "from-violet-700 to-fuchsia-500", pembe: "from-pink-600 to-rose-400" };

const TR: Record<string, string> = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", Ç: "c", Ğ: "g", İ: "i", I: "i", Ö: "o", Ş: "s", Ü: "u" };
function slugOf(s: string) {
  return s.replace(/[çğıöşüÇĞİIÖŞÜ]/g, (ch) => TR[ch] ?? ch).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 70);
}
const bump = () => { revalidatePath("/", "layout"); };

// ---- Kampanya ----
export async function saveCampaignAction(formData: FormData) {
  const a = await requirePerm("icerik");
  const back = (q: string) => redirect(`/yonetim/kampanyalar?${q}`);
  const title = t(formData, "title", 140), subtitle = t(formData, "subtitle", 240), badge = t(formData, "badge", 60);
  const href = t(formData, "href", 160) || "/turlar", validUntil = t(formData, "validUntil", 10);
  if (title.length < 5 || !badge) return back("hata=" + encodeURIComponent("Başlık ve rozet metni zorunludur."));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(validUntil)) return back("hata=" + encodeURIComponent("Geçerlilik tarihi seçin."));
  if (!/^(\/|https?:\/\/)/.test(href)) return back("hata=" + encodeURIComponent("Bağlantı / veya https:// ile başlamalı."));
  const slug = (t(formData, "slug", 80) || (slugOf(title))) || "kampanya";
  const c: Campaign = { slug, title, subtitle, badge, href, validUntil, grad: GRADS[t(formData, "grad", 20)] ?? GRADS.lacivert, conditions: t(formData, "conditions", 1500).split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 10), ...(getCampaign(slug)?.campaign.cta ? { cta: getCampaign(slug)!.campaign.cta } : {}), ...(getCampaign(slug)?.campaign.highlight ? { highlight: getCampaign(slug)!.campaign.highlight } : {}), ...(getCampaign(slug)?.campaign.badgeGradient ? { badgeGradient: getCampaign(slug)!.campaign.badgeGradient } : {}), ...(getCampaign(slug)?.campaign.priceNote ? { priceNote: getCampaign(slug)!.campaign.priceNote } : {}), ...(getCampaign(slug)?.campaign.bigTitle ? { bigTitle: true } : {}), ...(getCampaign(slug)?.campaign.badgeIcon ? { badgeIcon: getCampaign(slug)!.campaign.badgeIcon } : {}), ...(getCampaign(slug)?.campaign.titleIcon ? { titleIcon: getCampaign(slug)!.campaign.titleIcon } : {}) };
  saveCampaign(c, formData.get("active") === "on");
  audit(a.username, "icerik.kampanya", slug, title.slice(0, 60));
  bump();
  back("kaydedildi=1");
}
export async function deleteCampaignAction(formData: FormData) {
  const a = await requirePerm("icerik");
  const slug = t(formData, "slug", 80);
  deleteCampaign(slug); audit(a.username, "icerik.kampanya.sil", slug); bump();
  redirect("/yonetim/kampanyalar?kaydedildi=1");
}

// ---- SSS ----
export async function saveFaqAction(formData: FormData) {
  const a = await requirePerm("icerik");
  const q = t(formData, "q", 200), ans = t(formData, "a", 1500), id = Number(formData.get("id"));
  if (q.length < 5 || ans.length < 5) return redirect("/yonetim/kampanyalar?hata=" + encodeURIComponent("Soru ve cevap en az 5 karakter olmalı."));
  if (id && one("SELECT id FROM faqs WHERE id = ?", id)) run("UPDATE faqs SET q = ?, a = ? WHERE id = ?", q, ans, id);
  else run("INSERT INTO faqs (q, a, sort) VALUES (?,?,COALESCE((SELECT MAX(sort) FROM faqs),0)+1)", q, ans);
  audit(a.username, "icerik.sss", q.slice(0, 60)); bump();
  redirect("/yonetim/kampanyalar?kaydedildi=1");
}
export async function deleteFaqAction(formData: FormData) {
  const a = await requirePerm("icerik");
  const id = Number(formData.get("id"));
  run("DELETE FROM faqs WHERE id = ?", id); audit(a.username, "icerik.sss.sil", String(id)); bump();
  redirect("/yonetim/kampanyalar?kaydedildi=1");
}

// ---- Yazılar ----
export async function savePostAction(formData: FormData) {
  const a = await requirePerm("icerik");
  const back = (q: string) => redirect(`/yonetim/icerik?${q}`);
  const kind = t(formData, "kind", 10) as PostKind, title = t(formData, "title", 160), summary = t(formData, "summary", 300), body = t(formData, "body", 20000);
  if (!(kind in POST_KINDS)) return back("hata=" + encodeURIComponent("Tür seçin."));
  if (title.length < 5 || body.length < 20) return back("hata=" + encodeURIComponent("Başlık (5+) ve içerik (20+ karakter) gerekli."));
  const old = t(formData, "slug", 80);
  let slug = old || (slugOf(title)) || "yazi";
  if (!old && one("SELECT slug FROM posts WHERE slug = ?", slug)) slug += "-" + Date.now().toString(36).slice(-4);
  const published = formData.get("published") === "on" ? 1 : 0;
  if (old && one("SELECT slug FROM posts WHERE slug = ?", old)) run("UPDATE posts SET kind=?, title=?, summary=?, body=?, published=?, updated_at=datetime('now') WHERE slug=?", kind, title, summary, body, published, old);
  else run("INSERT INTO posts (slug, kind, title, summary, body, published, created_at, updated_at) VALUES (?,?,?,?,?,?,datetime('now'),datetime('now'))", slug, kind, title, summary, body, published);
  audit(a.username, "icerik.yazi", slug, title.slice(0, 60)); bump();
  back("kaydedildi=1");
}
export async function deletePostAction(formData: FormData) {
  const a = await requirePerm("icerik");
  const slug = t(formData, "slug", 80);
  run("DELETE FROM posts WHERE slug = ?", slug); audit(a.username, "icerik.yazi.sil", slug); bump();
  redirect("/yonetim/icerik?kaydedildi=1");
}
