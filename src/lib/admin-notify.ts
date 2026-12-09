"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { addOptout as addOptoutPhone, removeOptout as removeOptoutPhone } from "./optout";
import { CHANNELS, MAX_BULK, activeChannels, filterOf, listRecipients, newBatchId, sendBulk, type AudienceFilter, type Channel } from "./notifications";
import { normalizePhone } from "./notify-text";

const qs = (f: AudienceFilter) => new URLSearchParams({ ...(f.tur ? { tur: f.tur } : {}), ...(f.from ? { from: f.from } : {}), ...(f.to ? { to: f.to } : {}), ...(f.paidOnly === false ? { paidOnly: "0" } : {}) }).toString();

/** Geçmiş müşterilere toplu bilgilendirme mesajı: seçili kanallardan arka planda gönderilir. */
export async function sendBulkMessage(formData: FormData) {
  const a = await requirePerm("mesaj");
  const f = filterOf((k) => formData.get(k));
  const back = (q: string) => redirect(`/yonetim/bildirimler?${qs(f)}${qs(f) ? "&" : ""}${q}`);
  const text = String(formData.get("text") ?? "").trim().slice(0, 600);
  const channels = formData.getAll("kanal").map(String).filter((c): c is Channel => (CHANNELS as string[]).includes(c));
  if (text.length < 10) return back("hata=" + encodeURIComponent("En az 10 karakterlik bir mesaj yazın."));
  if (!channels.length) return back("hata=" + encodeURIComponent("En az bir kanal seçin."));
  const usable = channels.filter((c) => activeChannels().includes(c));
  if (!usable.length) return back("hata=" + encodeURIComponent("Seçili kanallar tanımlı değil (.env ayarlarına bakın)."));
  if (formData.get("onay") !== "on" || formData.get("ticari") !== "on") return back("hata=" + encodeURIComponent("Onay kutularını işaretleyin."));
  const { recipients } = listRecipients(f);
  if (!recipients.length) return back("hata=" + encodeURIComponent("Bu filtreye uyan alıcı yok."));
  if (recipients.length > MAX_BULK) return back("hata=" + encodeURIComponent(`Tek seferde en fazla ${MAX_BULK} kişiye gönderilir (${recipients.length} alıcı var); filtreyi daraltın.`));
  const batch = newBatchId();
  audit(a.username, "mesaj.toplu", `${usable.join("+")} · ${recipients.length} alıcı`, text.slice(0, 80));
  after(() => sendBulk({ text, channels: usable, recipients, actor: a.username, batch }));
  revalidatePath("/yonetim/bildirimler");
  back(`kuyruk=${recipients.length}`);
}

/** Mesaj almak istemeyen numarayı listeye ekler (toplu ve otomatik gönderimlerden hariç tutulur). */
export async function addOptout(formData: FormData) {
  const a = await requirePerm("mesaj");
  const p = normalizePhone(String(formData.get("phone") ?? ""));
  if (!p) redirect("/yonetim/bildirimler?hata=" + encodeURIComponent("Geçerli bir cep telefonu girin (05XX XXX XX XX)."));
  addOptoutPhone(p, "yonetim", String(formData.get("note") ?? ""));
  audit(a.username, "mesaj.optout.ekle", p);
  revalidatePath("/yonetim/bildirimler");
  redirect("/yonetim/bildirimler?optout=ok");
}

/** Engeli kaldırır (RED rozeti kalkar). next: dönülecek yönetim sayfası. */
export async function removeOptout(formData: FormData) {
  const a = await requirePerm("mesaj");
  const p = normalizePhone(String(formData.get("phone") ?? ""));
  const next = String(formData.get("next") ?? "");
  if (p && removeOptoutPhone(p)) audit(a.username, "mesaj.optout.sil", p);
  revalidatePath("/yonetim/bildirimler"); revalidatePath("/yonetim/musteriler");
  redirect(/^\/yonetim\/[a-z0-9\/?=&-]*$/i.test(next) ? next : "/yonetim/bildirimler");
}
