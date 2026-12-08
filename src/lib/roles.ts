/** Yönetim rolleri ve izinleri (saf; istemcide de kullanılabilir). */
export type Role = "yonetici" | "satis" | "muhasebe" | "izleyici";
export const ROLES: Role[] = ["yonetici", "satis", "muhasebe", "izleyici"];
export const ROLE_NAMES: Record<Role, string> = { yonetici: "Yönetici", satis: "Satış", muhasebe: "Muhasebe", izleyici: "İzleyici" };
export type Perm = "ozet" | "rezervasyon" | "rezervasyon.yaz" | "musteri" | "kimlik" | "finans" | "finans.yaz" | "tur" | "tur.yaz" | "mesaj" | "operasyon" | "kullanici" | "kayit" | "yedek" | "icerik" | "ayar";

const P: Record<Role, Perm[]> = {
  yonetici: ["ozet", "rezervasyon", "rezervasyon.yaz", "musteri", "kimlik", "finans", "finans.yaz", "tur", "tur.yaz", "mesaj", "operasyon", "kullanici", "kayit", "yedek", "icerik", "ayar"],
  satis: ["ozet", "rezervasyon", "rezervasyon.yaz", "musteri", "kimlik", "tur", "mesaj", "operasyon", "icerik"],
  muhasebe: ["ozet", "rezervasyon", "musteri", "finans", "finans.yaz", "tur", "operasyon"],
  izleyici: ["ozet", "tur", "operasyon", "finans"],
};
export const can = (role: Role | undefined, perm: Perm) => !!role && P[role].includes(perm);
