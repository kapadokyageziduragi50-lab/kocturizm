import { groupPhotos } from "@/data/tour-images";
import { branches as defaultBranches, company as base } from "./company";
import { all, one, run } from "./db";

export interface Company {
  agencyName: string; legalName: string; tursabBelgeNo: string; tursabGrup: string; telefon: string; whatsapp: string; kiralamaTelefon: string; eposta: string; adres: string;
  instagram: string; facebook: string; youtube: string;
  /** Üst şerit: turuncu kampanya butonu ve "ücretsiz iptal" metni (boşsa gösterilmez) */
  topbarCampaign: string; topbarHref: string;
  /** Üst kırmızı kampanya bandı (başlık boşsa veya bitiş geçmişse gösterilmez). promoEnd: "YYYY-MM-DDTHH:mm" (Türkiye saati) */
  promoTitle: string; promoText: string; promoEnd: string; promoHref: string; promoButton: string;
}
export interface Branch { city: string; name: string; address: string; phone: string }

export const DEFAULT_COMPANY: Company = {
  agencyName: base.agencyName, legalName: base.legalName, tursabBelgeNo: base.tursabBelgeNo, tursabGrup: base.tursabGrup, telefon: base.telefon, whatsapp: base.whatsapp, kiralamaTelefon: base.kiralamaTelefon, eposta: base.eposta, adres: base.adres,
  instagram: "https://www.instagram.com/nigdegeziduragi/", facebook: "https://www.facebook.com/nigkocturizm51", youtube: "",
  topbarCampaign: "Erken Rezervasyonda Sürpriz İndirimler!", topbarHref: "/kampanyalar",
  promoTitle: "2027 Erken Rezervasyon Fırsatları", promoText: "Seçili turlarda erken rezervasyon avantajı için kampanyalarımıza göz atın.", promoEnd: "2026-12-31T23:59", promoHref: "/kampanyalar", promoButton: "Fırsatları Keşfet",
};

export const getSetting = (key: string) => one<{ value: string }>("SELECT value FROM settings WHERE key = ?", key)?.value;
export const setSetting = (key: string, value: string) => run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value", key, value);
export const deleteSetting = (key: string) => run("DELETE FROM settings WHERE key = ?", key);

/** Yönetim panelinden girilen değerler varsayılanların üstüne yazılır (yalnızca sunucuda). */
export function getCompany(): Company {
  try { const c = { ...DEFAULT_COMPANY, ...(JSON.parse(getSetting("company") ?? "{}") as Partial<Company>) }; return { ...c, instagram: c.instagram || DEFAULT_COMPANY.instagram, facebook: c.facebook || DEFAULT_COMPANY.facebook }; } catch { return DEFAULT_COMPANY; }
}
export function getBranches(): Branch[] {
  try { const v = JSON.parse(getSetting("branches") ?? "null") as Branch[] | null; if (Array.isArray(v)) return v; } catch { /* varsayılan */ }
  return defaultBranches.map((b) => ({ ...b }));
}
export const waUrlOf = (c: Pick<Company, "whatsapp">) => `https://wa.me/90${c.whatsapp.replace(/\D/g, "").replace(/^0/, "")}`;

/** Tüm site kabuğunun ihtiyaç duyduğu, istemciye güvenle geçirilebilen özet. */
export function getSiteInfo() {
  const c = getCompany();
  return { agencyName: c.agencyName, tursabBelgeNo: c.tursabBelgeNo, telefon: c.telefon, whatsappUrl: waUrlOf(c), topbarCampaign: c.topbarCampaign, topbarHref: c.topbarHref, instagram: c.instagram, facebook: c.facebook };
}
/** Üst kampanya bandı: başlık yoksa veya süre dolmuşsa null. */
export function getPromo() {
  const c = getCompany();
  const end = c.promoEnd ? new Date(c.promoEnd + "+03:00") : null;
  if (!c.promoTitle || !end || Number.isNaN(end.getTime()) || end.getTime() <= Date.now()) return null;
  return { title: c.promoTitle, text: c.promoText, end: end.toISOString(), href: c.promoHref || "/kampanyalar", button: c.promoButton || "Fırsatları Keşfet" };
}
export type SiteInfo = ReturnType<typeof getSiteInfo>;

export const settingsCount = () => all("SELECT key FROM settings").length;

/** Ana sayfa / liste başlığı grup görseli: panelden yüklenen varsa o, yoksa data/tour-images varsayılanı. */
export function getGroupPhoto(id: string): { src: string; alt: string } | undefined {
  try {
    const m = JSON.parse(getSetting("group_photos") ?? "{}") as Record<string, string>;
    if (m[id] && /^[0-9a-f]{16}\.webp$/.test(m[id])) return { src: `/api/foto/${m[id]}`, alt: "" };
  } catch { /* varsayılan */ }
  return groupPhotos[id];
}
