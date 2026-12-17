"use server";

import { headers } from "next/headers";
import { rateLimit } from "./auth";
import { clientIpFrom } from "./client-ip";
import { looksLikeBot } from "./spam";
import { normalizePhone } from "./notify-text";
import { getTourBySlug } from "./tour-store";
import { programFileName } from "./tour-program";
import { sendTourProgram, CHANNEL_NAMES } from "./notifications";

export type SendProgramResult = { ok: true; message: string } | { ok: false; error: string };

/** "Tur programını telefonuma gönder" formu: numaraya tur programını (Word) WhatsApp ve/veya SMS ile yollar. */
export async function sendProgramToPhone(input: { slug: string; phone: string; hp?: string; ms?: number }): Promise<SendProgramResult> {
  if (looksLikeBot(input.hp, input.ms)) return { ok: true, message: "Tur programı gönderildi." };
  const tour = getTourBySlug(String(input.slug ?? "").slice(0, 120));
  if (!tour) return { ok: false, error: "Tur bulunamadı." };
  const phone = normalizePhone(String(input.phone ?? "").slice(0, 25));
  if (!phone) return { ok: false, error: "Geçerli bir cep telefonu girin (05xx xxx xx xx)." };
  const ip = clientIpFrom((await headers()).get("x-forwarded-for"));
  if (!rateLimit(`program:${phone}`, 3, 60 * 60_000) || !rateLimit(`program-ip:${ip}`, 10, 60 * 60_000)) return { ok: false, error: "Çok fazla istek gönderildi, lütfen biraz sonra tekrar deneyin." };
  const { sent, blocked } = await sendTourProgram(phone, { slug: tour.slug, title: tour.title, filename: programFileName(tour) });
  if (blocked) return { ok: false, error: "Bu numara mesaj almak istemeyenler listesinde. Programı aşağıdaki bağlantıdan indirebilirsiniz." };
  if (!sent.length) return { ok: false, error: "Şu anda telefona gönderim yapılamıyor. Programı aşağıdaki bağlantıdan Word olarak indirebilirsiniz." };
  return { ok: true, message: `Tur programı ${sent.map((c) => CHANNEL_NAMES[c]).join(" ve ")} ile telefonunuza gönderildi.` };
}
