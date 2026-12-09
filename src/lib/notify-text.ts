/** Bildirim metinleri ve telefon biçimi (saf fonksiyonlar; veritabanı/ağ yok, test edilebilir). */

/** Türkiye cep telefonunu 905XXXXXXXXX biçimine çevirir; geçersizse null. */
export function normalizePhone(input: string): string | null {
  const d = String(input ?? "").replace(/\D/g, "");
  let n = d;
  if (d.length === 10 && d.startsWith("5")) n = "90" + d;
  else if (d.length === 11 && d.startsWith("05")) n = "9" + d;
  return /^905\d{9}$/.test(n) ? n : null;
}

export interface MessageVars { ad: string; tur: string; tarih: string; kod: string; kisi: number; binis: string; link: string }

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const one = (s: string) => s.replace(/[\r\n\t]+/g, " ").trim();

/** Ödeme sonrası müşteriye giden SMS metni. */
export function paymentSms(v: MessageVars, agency: string): string {
  return `${agency}: Sayın ${cut(one(v.ad), 30)}, ödemeniz alındı. Rezervasyon kodunuz: ${v.kod}. ${cut(one(v.tur), 60)}, ${v.tarih}, ${v.kisi} kişi${v.binis ? `, biniş: ${cut(one(v.binis), 40)}` : ""}. Detay: ${v.link}`;
}

/** Her WhatsApp mesajının sonuna eklenen çıkış ibaresi. */
export const OPTOUT_NOTE = "Mesaj almak istemiyorsanız RED yazınız.";

/** WhatsApp ödeme şablonu (Meta onaylı) gövde değişkenleri — şablonda {{1}}…{{7}} sırasıyla ({{7}} = çıkış ibaresi). */
export function paymentWhatsAppParams(v: MessageVars): string[] {
  return [cut(one(v.ad), 30), v.kod, cut(one(v.tur), 60), v.tarih, String(v.kisi), v.link, OPTOUT_NOTE];
}

/** Toplu mesajdaki {ad} {tur} {tarih} {kod} yer tutucularını doldurur; bilinmeyenler olduğu gibi kalır. */
export function renderTemplate(text: string, v: Partial<MessageVars>): string {
  return text.replace(/\{(ad|tur|tarih|kod|kisi|binis|link)\}/g, (_, k: keyof MessageVars) => String(v[k] ?? ""));
}

export const firstName = (full: string) => one(full).split(" ")[0] || "Misafirimiz";

/** SMS karakter sayısı (Türkçe karakterli mesajlarda tek parça 70 karakter; uzun mesajlar parçalanır ve ücretlenir). */
export const smsSegments = (text: string) => {
  const ucs = /[^\x00-\x7F]/.test(text);
  const [single, multi] = ucs ? [70, 67] : [160, 153];
  return text.length <= single ? 1 : Math.ceil(text.length / multi);
};
