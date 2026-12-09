"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { getCompany, setSetting, type Branch, type Company } from "./site-settings";

const s = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
const url = (v: string) => (v === "" || /^https?:\/\/[^\s]+$/i.test(v) ? v : null);

/** Şirket/iletişim/sosyal medya/üst şerit ayarları. */
export async function saveCompany(formData: FormData) {
  const a = await requirePerm("ayar");
  const back = (q: string) => redirect(`/yonetim/ayarlar?${q}`);
  const cur = getCompany();
  const next: Company = {
    ...cur,
    agencyName: s(formData, "agencyName", 80), legalName: s(formData, "legalName", 160), tursabBelgeNo: s(formData, "tursabBelgeNo", 40), tursabGrup: s(formData, "tursabGrup", 4),
    telefon: s(formData, "telefon", 30), whatsapp: s(formData, "whatsapp", 30), kiralamaTelefon: s(formData, "kiralamaTelefon", 30), eposta: s(formData, "eposta", 120), adres: s(formData, "adres", 240),
    instagram: s(formData, "instagram", 200), facebook: s(formData, "facebook", 200), youtube: s(formData, "youtube", 200),
    topbarCampaign: s(formData, "topbarCampaign", 80), topbarHref: s(formData, "topbarHref", 120),
    promoTitle: s(formData, "promoTitle", 80), promoText: s(formData, "promoText", 140), promoEnd: s(formData, "promoEnd", 16), promoHref: s(formData, "promoHref", 120), promoButton: s(formData, "promoButton", 30),
  };
  if (!next.agencyName || !next.legalName || !next.telefon || !next.whatsapp) return back("hata=" + encodeURIComponent("Acenta adı, unvan, telefon ve WhatsApp zorunludur."));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(next.eposta)) return back("hata=" + encodeURIComponent("Geçerli bir e-posta girin."));
  for (const k of ["instagram", "facebook", "youtube"] as const) if (url(next[k]) === null) return back("hata=" + encodeURIComponent("Sosyal medya bağlantıları https:// ile başlamalıdır."));
  if (next.topbarHref && !/^(\/|https?:\/\/)/.test(next.topbarHref)) return back("hata=" + encodeURIComponent("Şerit bağlantısı / veya https:// ile başlamalıdır."));
  if (next.promoTitle && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(next.promoEnd)) return back("hata=" + encodeURIComponent("Kampanya bandı için bitiş tarih ve saatini seçin."));
  if (next.promoHref && !/^(\/|https?:\/\/)/.test(next.promoHref)) return back("hata=" + encodeURIComponent("Kampanya bandı bağlantısı / veya https:// ile başlamalıdır."));
  setSetting("company", JSON.stringify(next));
  audit(a.username, "ayar.sirket", next.agencyName, `belge ${next.tursabBelgeNo}`);
  revalidatePath("/", "layout");
  back("kaydedildi=1");
}

/** Şubeler: her satır "Şehir | Ad | Adres | Telefon". */
export async function saveBranches(formData: FormData) {
  const a = await requirePerm("ayar");
  const list: Branch[] = [];
  for (const line of String(formData.get("branches") ?? "").split(/\r?\n/)) {
    const p = line.split("|").map((x) => x.trim());
    if (p.length < 4 || !p[0] || !p[1]) continue;
    list.push({ city: p[0].slice(0, 40), name: p[1].slice(0, 80), address: p[2].slice(0, 240), phone: p[3].slice(0, 30) });
  }
  if (list.length > 40) return redirect("/yonetim/ayarlar?hata=" + encodeURIComponent("En fazla 40 şube."));
  setSetting("branches", JSON.stringify(list));
  audit(a.username, "ayar.subeler", `${list.length} şube`);
  revalidatePath("/", "layout");
  redirect("/yonetim/ayarlar?kaydedildi=1");
}
