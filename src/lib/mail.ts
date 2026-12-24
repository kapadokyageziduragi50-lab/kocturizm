import nodemailer from "nodemailer";
import { one, type ReservationRow } from "./db";
import { getCompany } from "./site-settings";
import { formatMoney } from "./pricing";
import { formatTourDate } from "./passenger-export";

const clean = (s: string) => s.replace(/[\r\n]+/g, " ").slice(0, 150);
const base = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

function transport() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  return nodemailer.createTransport({
    host, port: Number(process.env.SMTP_PORT ?? 587), secure: Number(process.env.SMTP_PORT) === 465,
    auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  });
}

/** Müşteriye onay + acentaya bildirim e-postası. SMTP tanımlı değilse yalnızca konsola özet yazar. */
export async function notifyReservation(code: string) {
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", code);
  if (!r) return;
  const t = transport();
  const link = `${base()}/rezervasyon/${r.code}`;
  const from = process.env.MAIL_FROM ?? `${getCompany().agencyName} <${getCompany().eposta}>`;
  if (!t) { console.log(`[mail] SMTP_HOST tanımlı değil; e-posta gönderilmedi (rezervasyon ${r.code}).`); return; }
  try {
    if (r.email) await t.sendMail({
      from, to: r.email, subject: clean(r.payment_status === "odendi" ? `Ödemeniz alındı, rezervasyonunuz onaylandı (${r.code})` : `Rezervasyon talebiniz alındı (${r.code})`),
      text: `Merhaba ${clean(r.name)},\n\n${r.tour_title} (${formatTourDate(r.departure)}) için ${r.people} kişilik ${r.payment_status === "odendi" ? "rezervasyonunuzun ödemesi alındı ve rezervasyonunuz onaylandı" : "rezervasyon talebiniz alındı"}.\nToplam: ${formatMoney(r.total, r.currency)}\nBiniş noktası: ${r.boarding ?? "-"}\n\nRezervasyon ve ödeme bilgileri: ${link}\n\n${getCompany().agencyName} · TÜRSAB Belge No: ${getCompany().tursabBelgeNo}`,
    });
    const to = process.env.NOTIFY_EMAIL;
    if (to) await t.sendMail({ from, to, subject: clean(`Yeni rezervasyon: ${r.tour_title} (${r.code})`), text: `${clean(r.name)} · ${r.phone} · ${r.people} kişi · ${formatMoney(r.total, r.currency)} · ${r.payment_status === "odendi" ? "ÖDENDİ" : "ödeme bekliyor"}\n${link}` });
  } catch (e) {
    console.error("[mail] gönderim hatası:", e instanceof Error ? e.message : e);
  }
}

export const siteBase = base;
export const mailConfigured = () => !!process.env.SMTP_HOST;

/** Bülten: her aboneye ayrı, abonelikten çık bağlantılı e-posta. Başarısız gönderimler sayılır. */
export async function sendBulletinMail(subject: string, body: string, subs: { email: string; token: string }[]) {
  const t = transport();
  if (!t) return { sent: 0, failed: subs.length, error: "SMTP_HOST tanımlı değil; e-posta gönderilemez." };
  const from = process.env.MAIL_FROM ?? `${getCompany().agencyName} <${getCompany().eposta}>`;
  let sent = 0, failed = 0;
  for (const s of subs) {
    const link = `${base()}/bulten/iptal?t=${s.token}`;
    try {
      await t.sendMail({ from, to: s.email, subject: clean(subject), text: `${body}\n\n—\n${getCompany().agencyName} · TÜRSAB Belge No: ${getCompany().tursabBelgeNo}\nBu e-postayı bültenimize abone olduğunuz için aldınız. Abonelikten çıkmak için: ${link}`, headers: { "List-Unsubscribe": `<${link}>` } });
      sent++;
    } catch (e) { failed++; console.error("[mail] bülten hatası:", e instanceof Error ? e.message : e); }
  }
  return { sent, failed, error: null as string | null };
}

/** Yönetime bildirim (yeni mesaj, iptal talebi, yorum). NOTIFY_EMAIL + SMTP yoksa yalnızca konsola yazar. */
export async function notifyAdmin(subject: string, text: string) {
  const to = process.env.NOTIFY_EMAIL, t = transport();
  if (!to || !t) { console.log(`[bildirim] ${clean(subject)}`); return; }
  try { await t.sendMail({ from: process.env.MAIL_FROM ?? `${getCompany().agencyName} <${getCompany().eposta}>`, to, subject: clean(subject), text: text.slice(0, 2000) }); }
  catch (e) { console.error("[bildirim] gönderilemedi", (e as Error).message); }
}

/** Hareket iptali: müşteriye bilgilendirme (SMTP yoksa konsola yazar). */
export async function sendDepartureCancelMail(r: { code: string; name: string; email: string; tour_title: string; departure: string; refund: number; currency: string }) {
  const t = transport();
  const text = `Merhaba ${clean(r.name)},\n\n${r.tour_title} (${formatTourDate(r.departure)}) hareketimiz, asgari katılımcı sayısına ulaşılamadığı için iptal edilmiştir. Rezervasyon kodunuz: ${r.code}.\n${r.refund > 0 ? `Ödediğiniz ${formatMoney(r.refund, r.currency as never)} tutarın tamamı iade edilecektir.` : "Herhangi bir ödeme yapmadığınız için ücret tahsil edilmemiştir."}\nBaşka bir tarihte yer ayırtmak veya bilgi almak için bizimle iletişime geçebilirsiniz.\n\n${getCompany().agencyName} · ${getCompany().telefon}`;
  if (!t) { console.log(`[e-posta] hareket iptali → ${r.code}`); return false; }
  if (!r.email) return false;
  try { await t.sendMail({ from: process.env.MAIL_FROM ?? `${getCompany().agencyName} <${getCompany().eposta}>`, to: r.email, subject: clean(`${r.tour_title} hareketi iptal edildi`), text }); return true; }
  catch (e) { console.error("[e-posta] hareket iptali gönderilemedi", (e as Error).message); return false; }
}

/** İptal talebine verilen yanıt (onay/ret) müşteriye e-postayla gider; SMTP yoksa konsola yazar. */
export async function sendCancelDecisionMail(to: string, code: string, text: string) {
  const t = transport();
  if (!to) return false;
  if (!t) { console.log(`[e-posta] iptal talebi yanıtı → ${code} (SMTP yok)`); return false; }
  try { await t.sendMail({ from: process.env.MAIL_FROM ?? `${getCompany().agencyName} <${getCompany().eposta}>`, to, subject: clean(`İptal talebiniz hakkında (${code})`), text: `${text}\n\nRezervasyon: ${base()}/rezervasyon/${code}\n\n${getCompany().agencyName} · TÜRSAB Belge No: ${getCompany().tursabBelgeNo}` }); return true; }
  catch (e) { console.error("[e-posta] iptal yanıtı gönderilemedi", (e as Error).message); return false; }
}

/** Şifre sıfırlama bağlantısı (SMTP yoksa yalnızca geliştirme için bağlantıyı konsola yazar). */
export async function sendPasswordResetMail(email: string, name: string, token: string) {
  const link = `${base()}/sifre-sifirla?t=${token}`, t = transport();
  if (!t) { console.log(`[e-posta] şifre sıfırlama bağlantısı oluşturuldu (SMTP yok)${process.env.NODE_ENV === "production" ? "" : ": " + link}`); return; }
  try { await t.sendMail({ from: process.env.MAIL_FROM ?? `${getCompany().agencyName} <${getCompany().eposta}>`, to: email, subject: "Şifre sıfırlama", text: `Merhaba ${clean(name)},\n\nŞifrenizi sıfırlamak için aşağıdaki bağlantıyı kullanın (1 saat geçerlidir):\n${link}\n\nBu isteği siz yapmadıysanız bu e-postayı yok sayabilirsiniz.\n\n${getCompany().agencyName}` }); }
  catch (e) { console.error("[e-posta] şifre sıfırlama gönderilemedi", (e as Error).message); }
}
