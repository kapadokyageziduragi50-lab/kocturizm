import { hasPrice } from "./format";
import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { getBoardingPoints, getGroupOfCategory, hasRooms, hotelPrice, pickHotel } from "@/data/tours";
import { isCurrency, isRoomType, quote, roomFits, roomOptions, roomSupplementTry, type RoomType } from "./pricing";
import { getRates } from "./fx";
import { childAgeError } from "./child-age";
import { getTourBySlug } from "./tour-store";
import { encryptField } from "./crypto";
import { notifyReservation } from "./mail";
import { syncReservation } from "./sheets";
import { isValidPassport, isValidTc, normalizePhoneTR } from "./validate";
import { db, run } from "./db";
import { rateLimit } from "./auth";
import { activeUnpaid, HAVALE_HOLD_HOURS, seatsLeft } from "./seats";

export type Fail = { ok: false; error: string };
export const fail = (error: string): Fail => ({ ok: false, error });
/** Bir telefonla aynı anda en çok bu kadar ödenmemiş rezervasyon tutulabilir. */
const MAX_UNPAID = 5;
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const clean = (s: unknown, max: number) => String(s ?? "").trim().slice(0, max);

/** "GG-AA-YYYY" (ayırıcı - . /) → ISO "yyyy-mm-dd"; geçersiz, gelecek veya 1900 öncesi tarih için null. */
export function parseBirthDate(raw: unknown): string | null {
  const m = /^(\d{1,2})[-./](\d{1,2})[-./](\d{4})$/.exec(String(raw ?? "").trim());
  if (!m) return null;
  const d = Number(m[1]), mo = Number(m[2]), y = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (y < 1900 || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return null;
  const iso = `${y}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return iso > new Date().toISOString().slice(0, 10) ? null : iso;
}

export interface ReservationInput {
  slug: string; date: string; adults: number; children: number; currency: string; mode: string;
  passengers: { name: string; idType: string; idNo: string; /** Doğum tarihi "GG-AA-YYYY" */ dob?: string; /** Yurt dışı turlarda yetişkin T.C. vatandaşıysa (pasaporta ek) */ citizen?: boolean; tc?: string }[];
  phone: string; email: string; boarding: string; /** Otel oda tipi (konaklamalı turlarda zorunlu) */ room?: string; /** Otel seçeneği indeksi (otel seçenekli turlarda) */ hotel?: number; acceptedContract: boolean; acceptedKvkk: boolean;
}

export interface CoreOptions { /** Yönetici adına açılıyorsa kullanıcı adı: onay kutuları ve hız sınırı aranmaz. */ admin?: string; userId?: number | null; ip?: string }
export type CoreResult = { ok: true; code: string; mode: "online" | "havale" } | Fail;

export async function createReservationCore(input: ReservationInput, opts: CoreOptions = {}): Promise<CoreResult> {
  const tour = getTourBySlug(clean(input.slug, 120));
  if (!tour) return fail("Tur bulunamadı.");
  const foreign = ["yurtdisi"].includes(getGroupOfCategory(tour.category));
  const adults = Math.floor(Number(input.adults)), children = Math.floor(Number(input.children) || 0), people = adults + children;
  if (!Number.isFinite(adults) || adults < 1 || children < 0 || people > 10) return fail("Kişi sayısı geçersiz (en az 1 yetişkin, toplam en fazla 10 kişi).");
  const currency = isCurrency(input.currency) ? input.currency : "TRY";
  if (currency !== "TRY" && !foreign) return fail("Bu tur yalnızca TL ile satılır.");
  const email = clean(input.email, 120).toLowerCase();
  const phone = normalizePhoneTR(clean(input.phone, 25));
  if (!phone) return fail("Geçerli bir cep telefonu girin (05xx xxx xx xx).");
  if (email && !emailRe.test(email)) return fail("Geçerli bir e-posta girin veya alanı boş bırakın.");
  const list = Array.isArray(input.passengers) ? input.passengers : [];
  if (list.length !== people) return fail("Lütfen tüm yolcuların bilgilerini girin.");
  const parsed: { name: string; idType: "tc" | "pasaport"; idNo: string; dob: string | null; tc: string | null }[] = [];
  const seen = new Set<string>();
  for (const [i, p] of list.entries()) {
    const label = i === 0 ? "Ana yolcunun" : `${i + 1}. yolcunun`;
    const name = clean(p?.name, 80), idType = p?.idType === "pasaport" ? "pasaport" : "tc";
    const idNo = clean(p?.idNo, 20).replace(/\s+/g, "").toUpperCase();
    if (name.length < 3 || !name.includes(" ")) return fail(`${label} adını ve soyadını girin.`);
    if (foreign && idType !== "pasaport") return fail("Yurt dışı turlarda pasaport numarası zorunludur.");
    if (idType === "tc" ? !isValidTc(idNo) : !isValidPassport(idNo)) return fail(`${label} ${idType === "tc" ? "T.C. Kimlik No (11 hane)" : "pasaport numarası (6-9 harf/rakam)"} geçersiz.`);
    if (seen.has(idNo)) return fail(`${label} kimlik/pasaport numarası başka bir yolcuyla aynı.`);
    seen.add(idNo);
    const dobRaw = clean(p?.dob, 12);
    const dob = parseBirthDate(dobRaw);
    if (dobRaw ? !dob : !opts.admin) return fail(`${label} doğum tarihini GG-AA-YYYY biçiminde girin (örn. 15-04-1985).`);
    const ageError = i >= adults ? childAgeError(dobRaw, tour.childAges) : null;
    if (ageError) return fail(`${i - adults + 1}. çocuk · ${ageError}`);
    // Yurt dışı turda "T.C. vatandaşıyım" işaretli yetişkinden pasaporta ek T.C. Kimlik No istenir
    const tcRaw = foreign && i < adults ? clean(p?.tc, 20).replace(/\s+/g, "") : "";
    if (foreign && i < adults && (tcRaw || (p?.citizen && !opts.admin)) && !isValidTc(tcRaw)) return fail(`${label} T.C. Kimlik No'sunu (11 hane) girin.`);
    if (tcRaw && seen.has(tcRaw)) return fail(`${label} T.C. Kimlik No'su başka bir yolcuyla aynı.`);
    if (tcRaw) seen.add(tcRaw);
    parsed.push({ name, idType, idNo, dob, tc: tcRaw || null });
  }
  const boarding = clean(input.boarding, 120);
  if (!getBoardingPoints(tour).includes(boarding)) return fail("Lütfen listeden bir biniş noktası seçin.");
  if (!opts.admin && (!input.acceptedContract || !input.acceptedKvkk)) return fail("Paket Tur Sözleşmesi ve KVKK Aydınlatma Metni onayı gereklidir.");
  if (!hasPrice(tour)) return fail("Bu turun fiyatı henüz açıklanmadı. Bilgi almak için bizi arayın.");
  if (!tour.departures.includes(input.date)) return fail("Seçilen hareket tarihi geçerli değil.");
  const mode = opts.admin || input.mode === "havale" ? "havale" : "online";
  if (!opts.admin && (!rateLimit(`res:${email || phone}`, 5, 15 * 60_000) || !rateLimit(`res-ip:${opts.ip ?? "yerel"}`, 10, 60 * 60_000))) return fail("Çok fazla deneme yaptınız, lütfen biraz sonra tekrar deneyin.");
  if (!opts.admin && activeUnpaid(phone) >= MAX_UNPAID) return fail("Ödeme bekleyen rezervasyonlarınız var. Yeni rezervasyon için önce ödemenizi tamamlayın veya bizi arayın.");

  let room: RoomType | null = null;
  if (hasRooms(tour)) {
    room = isRoomType(input.room) ? input.room : opts.admin ? roomOptions(people)[0] : null;
    if (!room) return fail("Lütfen oda tipini seçin.");
    if (!roomFits(room, people)) return fail("Seçtiğiniz oda tipi kişi sayısına uygun değil.");
  }
  const hotelIdx = pickHotel(tour, input.hotel);
  if (hotelIdx !== null && !opts.admin && Number(input.hotel) !== hotelIdx) return fail("Lütfen listeden bir otel seçin.");
  const hotelName = hotelIdx === null ? null : tour.hotelOptions![hotelIdx].name;
  const rates = await getRates();
  const unit = hotelPrice(tour, hotelIdx, room === "single");
  const q = quote({ unitTry: unit.price, adults, children, childPercent: tour.childPercent, supplementTry: unit.ownSingle ? 0 : roomSupplementTry(room, people), currency, rates });
  const [lead, ...others] = parsed;
  const extra = others.map((p) => ({ name: p.name, idType: p.idType, idNoEnc: encryptField(p.idNo), ...(p.dob ? { dob: p.dob } : {}), ...(p.tc ? { tcEnc: encryptField(p.tc) } : {}) }));
    const code = "NK" + crypto.randomBytes(7).toString("hex").toUpperCase();
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const left = seatsLeft(tour, input.date);
    if (people > left) { d.exec("ROLLBACK"); return fail(left === 0 ? "Bu tarihte kontenjan dolmuştur." : `Bu tarihte yalnızca ${left} kişilik yer kaldı.`); }
    run(`INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, user_id, id_type, id_no_enc, boarding, passengers, currency, children, online, fx_rate, birth_date, room_type, hotel, lead_tc_enc, hold_hours)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`, code, tour.slug, tour.title, input.date, people, q.adultUnit, q.total, lead.name, phone, email, opts.userId ?? null, lead.idType, encryptField(lead.idNo), boarding, extra.length ? JSON.stringify(extra) : null, currency, children, mode === "online" ? 1 : 0, rates[currency], lead.dob, room, hotelName, lead.tc ? encryptField(lead.tc) : null, opts.admin ? 0 : mode === "havale" ? HAVALE_HOLD_HOURS : null);
    d.exec("COMMIT");
  } catch (e) {
    d.exec("ROLLBACK");
    console.error("rezervasyon hatası", e);
    return fail("Rezervasyon kaydedilemedi, lütfen tekrar deneyin.");
  }
  revalidatePath(`/turlar/${tour.slug}`);
  // Havale seçildiyse hemen kaydı gönder; çevrimiçi ödemede onay/ödeme sonrası gönderilir (callback).
  if (mode === "havale") after(async () => { await syncReservation(code); await notifyReservation(code); });
  return { ok: true, code, mode };
}

