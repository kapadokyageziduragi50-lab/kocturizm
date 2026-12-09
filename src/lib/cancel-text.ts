/** İptal talebi yanıt metinleri ve gün hesabı (saf fonksiyonlar). */
export const daysUntilDate = (iso: string, now = new Date()) => Math.ceil((new Date(iso).getTime() - now.getTime()) / 86_400_000);

const money = (n: number, cur: string) => `${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2 }).format(n)} ${cur === "TRY" ? "TL" : cur}`;
const one = (s: string) => s.replace(/[\r\n]+/g, " ").trim();

export function cancelDecisionText(v: { decision: "onayla" | "reddet"; ad: string; kod: string; tur: string; refund: number; currency: string; card: boolean; message: string; telefon: string }): string {
  const ad = one(v.ad).split(" ")[0] || "Misafirimiz";
  const note = v.message ? ` ${one(v.message)}` : "";
  if (v.decision === "reddet")
    return `Sayın ${ad}, ${v.kod} kodlu rezervasyonunuz için iptal talebiniz değerlendirildi ancak onaylanamadı.${note} Rezervasyonunuz devam etmektedir. Bilgi: ${v.telefon}`;
  const iade = v.refund > 0 ? ` ${money(v.refund, v.currency)} iade edilecektir${v.card ? "; tutar bankanıza iş günü içinde yansır" : ""}.` : " Bu iptalde iade tutarı bulunmamaktadır.";
  return `Sayın ${ad}, ${v.kod} kodlu rezervasyonunuzun (${one(v.tur)}) iptal talebi onaylandı.${iade}${note} Bilgi: ${v.telefon}`;
}
