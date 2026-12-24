"use server";

import { revalidatePath } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { getAdmin, hashPassword, newSalt, requirePerm, safeEqual, envAdminName, startAdminSession } from "./auth";
import { db, one, run } from "./db";
import { EXPENSE_CATEGORIES } from "./expense-categories";
import { isCurrency, round2 } from "./pricing";
import { getRates } from "./fx";
import { ROLES, type Role } from "./roles";
import { syncReservation } from "./sheets";
import { isValidPassport, isValidTc, normalizePhoneTR } from "./validate";
import { getGroupOfCategory } from "@/data/tours";
import { decryptField, encryptField } from "./crypto";
import { extraPassengers, type ExtraPassenger } from "./passenger-export";
import { seatsLeft } from "./seats";
import { listAdminTours } from "./tour-store";
import { decideCancellation } from "./cancel-requests";
import { sendCancelDecisionMail } from "./mail";
import { notifyCustomerSms } from "./notifications";
import { createReservationCore, type ReservationInput } from "./reservation-core";

const text = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().slice(0, max);
const isoDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(new Date(s).getTime());
const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// ---- Giderler ----
export async function addExpense(formData: FormData) {
  const a = await requirePerm("finans.yaz");
  const back = (e: string) => redirect(`/yonetim/finans/giderler?hata=${encodeURIComponent(e)}`);
  const date = text(formData.get("date"), 10), category = text(formData.get("category"), 40), description = text(formData.get("description"), 200);
  const amount = Number(String(formData.get("amount") ?? "").replace(/\./g, "").replace(",", "."));
  const currency = String(formData.get("currency"));
  if (!isoDate(date)) return back("Tarih geçersiz.");
  if (!(EXPENSE_CATEGORIES as readonly string[]).includes(category)) return back("Gider türü seçin.");
  if (description.length < 2) return back("Açıklama yazın.");
  if (!(amount > 0 && amount < 1e9) || !isCurrency(currency)) return back("Tutar veya para birimi geçersiz.");
  const manual = Number(String(formData.get("rate") ?? "").replace(",", "."));
  const fx = currency === "TRY" ? 1 : manual > 0 ? manual : (await getRates())[currency];
  const slug = text(formData.get("tour"), 120) || null;
  if (slug && !listAdminTours().some((t) => t.raw.slug === slug)) return back("Tur bulunamadı.");
  const dep = text(formData.get("departure"), 10) || null;
  if (dep && !isoDate(dep)) return back("Hareket tarihi geçersiz.");
  run("INSERT INTO expenses (date, category, description, tour_slug, departure, amount, currency, fx_rate, amount_try, created_by) VALUES (?,?,?,?,?,?,?,?,?,?)",
    date, category, description, slug, dep, amount, currency, fx, round2(amount * fx), a.username);
  audit(a.username, "gider.ekle", slug ?? "genel", `${category} ${amount} ${currency}`);
  revalidatePath("/yonetim/finans", "layout");
  redirect("/yonetim/finans/giderler?eklendi=1");
}

export async function removeExpense(formData: FormData) {
  const a = await requirePerm("finans.yaz");
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;
  const e = one<{ description: string; amount: number; currency: string }>("SELECT description, amount, currency FROM expenses WHERE id = ?", id);
  run("DELETE FROM expenses WHERE id = ?", id);
  audit(a.username, "gider.sil", String(id), e ? `${e.description} ${e.amount} ${e.currency}` : null);
  revalidatePath("/yonetim/finans", "layout");
}

// ---- Rezervasyon düzenleme ----
export async function updateReservation(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const code = text(formData.get("code"), 20);
  const back = (q: string) => redirect(`/yonetim/rezervasyonlar/${code}?${q}`);
  const r = one<{ id: number; total: number; payment_status: string; name: string; phone: string; email: string; boarding: string | null }>("SELECT id, total, payment_status, name, phone, email, boarding FROM reservations WHERE code = ?", code);
  if (!r || !/^NK[0-9A-F]{14}$/.test(code)) redirect("/yonetim/rezervasyonlar");
  const name = text(formData.get("name"), 80), email = text(formData.get("email"), 120).toLowerCase();
  const phone = normalizePhoneTR(text(formData.get("phone"), 25));
  if (name.length < 3 || (email !== "" && !emailRe.test(email)) || !phone) return back("hata=" + encodeURIComponent("Ad, telefon (05xx…) veya e-posta geçersiz."));
  const status = String(formData.get("status")), payment = String(formData.get("payment"));
  if (!["beklemede", "onaylandi", "iptal"].includes(status) || !["bekliyor", "odendi", "iade"].includes(payment)) return back("hata=" + encodeURIComponent("Durum geçersiz."));
  const refund = Number(String(formData.get("refund") ?? "0").replace(",", ".")) || 0;
  if (refund < 0 || refund > r.total) return back("hata=" + encodeURIComponent("İade tutarı 0 ile toplam tutar arasında olmalıdır."));
  const note = text(formData.get("note"), 1000) || null;
  const boarding = text(formData.get("boarding"), 120) || r.boarding;
  run("UPDATE reservations SET name = ?, phone = ?, email = ?, boarding = ?, note = ?, status = ?, payment_status = ?, refund_amount = ?, paid_at = CASE WHEN ? = 'odendi' AND paid_at IS NULL THEN CURRENT_TIMESTAMP ELSE paid_at END WHERE id = ?",
    name, phone, email, boarding, note, status, payment, refund, payment, r.id);
  const changed = [name !== r.name && "ad", phone !== r.phone && "telefon", email !== r.email && "e-posta", payment !== r.payment_status && `ödeme→${payment}`, refund > 0 && `iade ${refund}`].filter(Boolean).join(", ");
  audit(a.username, "rezervasyon.duzenle", code, changed || "not/durum");
  after(() => syncReservation(code));
  revalidatePath("/yonetim", "layout"); revalidatePath("/admin/yolcular");
  back("kaydedildi=1");
}

// ---- Mesajlar ----
export async function setMessageStatus(formData: FormData) {
  const a = await requirePerm("mesaj");
  const id = Number(formData.get("id")), status = String(formData.get("status"));
  if (!Number.isInteger(id) || !["yeni", "okundu", "cevaplandi"].includes(status)) return;
  run("UPDATE messages SET status = ? WHERE id = ?", status, id);
  audit(a.username, "mesaj.durum", String(id), status);
  revalidatePath("/yonetim", "layout");
}

// ---- Yönetici kullanıcılar ----
export async function createAdminUser(formData: FormData) {
  const a = await requirePerm("kullanici");
  const back = (e: string) => redirect(`/yonetim/kullanicilar?hata=${encodeURIComponent(e)}`);
  const username = text(formData.get("username"), 30).toLowerCase(), name = text(formData.get("name"), 80), role = String(formData.get("role")) as Role;
  const password = String(formData.get("password") ?? "");
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) return back("Kullanıcı adı 3-30 karakter (harf, rakam, . _ -) olmalıdır.");
  if (username === envAdminName() || one("SELECT id FROM admin_users WHERE username = ?", username)) return back("Bu kullanıcı adı kullanılıyor.");
  if (name.length < 2 || !ROLES.includes(role)) return back("Ad ve rol gerekli.");
  if (password.length < 10) return back("Parola en az 10 karakter olmalıdır.");
  const salt = newSalt();
  run("INSERT INTO admin_users (username, name, role, pass_hash, salt) VALUES (?,?,?,?,?)", username, name, role, hashPassword(password, salt), salt);
  audit(a.username, "kullanici.ekle", username, role);
  revalidatePath("/yonetim/kullanicilar");
  redirect("/yonetim/kullanicilar?eklendi=1");
}

export async function updateAdminUser(formData: FormData) {
  const a = await requirePerm("kullanici");
  const username = text(formData.get("username"), 30);
  const role = String(formData.get("role")) as Role, active = formData.get("active") === "1" ? 1 : 0;
  if (!ROLES.includes(role) || !one("SELECT id FROM admin_users WHERE username = ?", username)) return;
  const pw = String(formData.get("password") ?? "");
  if (pw) {
    if (pw.length < 10) redirect("/yonetim/kullanicilar?hata=" + encodeURIComponent("Yeni parola en az 10 karakter olmalıdır."));
    const salt = newSalt();
    run("UPDATE admin_users SET pass_hash = ?, salt = ?, session_version = session_version + 1 WHERE username = ?", hashPassword(pw, salt), salt, username);
  }
  run("UPDATE admin_users SET role = ?, active = ? WHERE username = ?", role, active, username);
  audit(a.username, "kullanici.duzenle", username, `${role}${active ? "" : " pasif"}${pw ? " + parola" : ""}`);
  revalidatePath("/yonetim/kullanicilar");
}

export async function changeOwnPassword(formData: FormData) {
  const a = await getAdmin();
  if (!a) redirect("/yonetim");
  const back = (q: string) => redirect(`/yonetim/hesap?${q}`);
  if (a.env) return back("hata=" + encodeURIComponent("Bu hesabın parolası sunucu ortam değişkenindedir (ADMIN_PASSWORD)."));
  const cur = String(formData.get("current") ?? ""), next = String(formData.get("next") ?? "");
  const u = one<{ pass_hash: string; salt: string }>("SELECT pass_hash, salt FROM admin_users WHERE username = ?", a.username);
  if (!u || !safeEqual(hashPassword(cur, u.salt), u.pass_hash)) return back("hata=" + encodeURIComponent("Mevcut parola hatalı."));
  if (next.length < 10) return back("hata=" + encodeURIComponent("Yeni parola en az 10 karakter olmalıdır."));
  const salt = newSalt();
  run("UPDATE admin_users SET pass_hash = ?, salt = ?, session_version = session_version + 1 WHERE username = ?", hashPassword(next, salt), salt, a.username);
  await startAdminSession(a.username); // bu cihaz açık kalır, diğerleri düşer
  audit(a.username, "parola.degistir");
  back("kaydedildi=1");
}

// ---- Müşteri adına rezervasyon ----
export async function createAdminReservation(input: ReservationInput, markPaid: boolean): Promise<{ ok: true; code: string } | { ok: false; error: string }> {
  const a = await requirePerm("rezervasyon.yaz");
  const res = await createReservationCore(input, { admin: a.username });
  if (!res.ok) return res;
  if (markPaid) run("UPDATE reservations SET status = 'onaylandi', payment_status = 'odendi', paid_at = CURRENT_TIMESTAMP WHERE code = ?", res.code);
  audit(a.username, "rezervasyon.olustur", res.code, `${input.slug} ${input.date}${markPaid ? " (ödendi)" : ""}`);
  after(async () => { await syncReservation(res.code); });
  revalidatePath("/yonetim", "layout");
  return { ok: true, code: res.code };
}

// ---- Yolcu düzenleme / tarih taşıma ----
const CODE = /^NK[0-9A-F]{14}$/;
export async function updatePassengers(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const code = text(formData.get("code"), 20);
  const back = (q: string) => redirect(`/yonetim/rezervasyonlar/${code}?${q}`);
  const err = (e: string) => back("hata=" + encodeURIComponent(e));
  const r = CODE.test(code) ? one<{ id: number; tour_slug: string; people: number; name: string; id_type: string | null; id_no_enc: string | null; passengers: string | null }>("SELECT id, tour_slug, people, name, id_type, id_no_enc, passengers FROM reservations WHERE code = ?", code) : undefined;
  if (!r) redirect("/yonetim/rezervasyonlar");
  const tour = listAdminTours().find((t) => t.raw.slug === r.tour_slug)?.tour;
  const foreign = !!tour && ["yurtdisi"].includes(getGroupOfCategory(tour.category));
  const existing: ExtraPassenger[] = [{ name: r.name, idType: (r.id_type ?? "tc") as "tc" | "pasaport", idNoEnc: r.id_no_enc ?? "" }, ...extraPassengers(r as never)];
  const out: ExtraPassenger[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < existing.length; i++) {
    const name = text(formData.get(`name_${i}`), 80);
    if (name.length < 3 || !name.includes(" ")) return err(`${i + 1}. yolcunun adı ve soyadı gerekli.`);
    let idType = existing[i].idType === "pasaport" ? "pasaport" : "tc";
    let idNoEnc = existing[i].idNoEnc;
    const newId = text(formData.get(`id_${i}`), 20).replace(/\s+/g, "").toUpperCase();
    if (newId) {
      idType = String(formData.get(`type_${i}`)) === "pasaport" ? "pasaport" : "tc";
      if (foreign && idType !== "pasaport") return err("Yurt dışı turlarda pasaport numarası zorunludur.");
      if (idType === "tc" ? !isValidTc(newId) : !isValidPassport(newId)) return err(`${i + 1}. yolcunun kimlik/pasaport numarası geçersiz.`);
      idNoEnc = encryptField(newId);
    }
    const plain = decryptField(idNoEnc);
    if (seen.has(plain)) return err("Aynı kimlik numarası iki yolcuda var.");
    seen.add(plain);
    // Doğum tarihi (müşterinin girdiği) düzenlemede korunur
    out.push({ name, idType: idType as "tc" | "pasaport", idNoEnc, ...(existing[i].dob ? { dob: existing[i].dob } : {}), ...(existing[i].tcEnc ? { tcEnc: existing[i].tcEnc } : {}) });
  }
  const [lead, ...rest] = out;
  run("UPDATE reservations SET name = ?, id_type = ?, id_no_enc = ?, passengers = ? WHERE id = ?", lead.name, lead.idType, lead.idNoEnc, rest.length ? JSON.stringify(rest) : null, r.id);
  audit(a.username, "rezervasyon.yolcu-duzenle", code, `${out.length} yolcu`);
  after(() => syncReservation(code));
  revalidatePath("/yonetim", "layout"); revalidatePath("/admin/yolcular");
  back("kaydedildi=1");
}

export async function moveReservation(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const code = text(formData.get("code"), 20), date = text(formData.get("date"), 10);
  const back = (q: string) => redirect(`/yonetim/rezervasyonlar/${code}?${q}`);
  const r = CODE.test(code) ? one<{ id: number; tour_slug: string; people: number; departure: string }>("SELECT id, tour_slug, people, departure FROM reservations WHERE code = ?", code) : undefined;
  if (!r) redirect("/yonetim/rezervasyonlar");
  const tour = listAdminTours().find((t) => t.raw.slug === r.tour_slug)?.tour;
  if (!tour || !tour.departures.includes(date)) return back("hata=" + encodeURIComponent("Seçilen tarih bu tur için satışta değil."));
  if (date === r.departure) return back("hata=" + encodeURIComponent("Rezervasyon zaten bu tarihte."));
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const left = seatsLeft(tour, date);
    if (r.people > left) { d.exec("ROLLBACK"); return back("hata=" + encodeURIComponent(`Yeni tarihte yalnızca ${left} kişilik yer var.`)); }
    run("UPDATE reservations SET departure = ? WHERE id = ?", date, r.id);
    d.exec("COMMIT");
  } catch (e) { d.exec("ROLLBACK"); throw e; }
  audit(a.username, "rezervasyon.tarih-tasi", code, `${r.departure} → ${date}`);
  after(() => syncReservation(code));
  revalidatePath("/yonetim", "layout"); revalidatePath(`/turlar/${r.tour_slug}`);
  back("kaydedildi=1");
}

// ---- Müşteri iptal talebi (yönetici tarafı): ayrıntılı ekran /yonetim/iptal-talepleri; buradaki hızlı işlem aynı çekirdeği kullanır ----
export async function handleCancelRequest(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const code = text(formData.get("code"), 20), decision = formData.get("decision") === "reddet" ? "reddet" : "onayla";
  const back = (q: string) => redirect(`/yonetim/rezervasyonlar/${code}?${q}`);
  if (!CODE.test(code)) return back("hata=" + encodeURIComponent("İptal talebi bulunamadı."));
  const refund = Number(String(formData.get("refund") ?? "0").replace(",", ".")) || 0;
  const res = decideCancellation(code, decision, { refund, message: String(formData.get("message") ?? ""), actor: a.username });
  if (!res.ok) return back("hata=" + encodeURIComponent(res.error));
  audit(a.username, decision === "reddet" ? "iptal-talebi.reddet" : "iptal-talebi.onayla", code, decision === "onayla" ? `iade ${res.refund}` : undefined);
  after(async () => { await syncReservation(code); await sendCancelDecisionMail(res.email, code, res.text); await notifyCustomerSms(res.phone, res.text, "iptal", code); });
  revalidatePath("/yonetim", "layout");
  back("kaydedildi=1");
}
