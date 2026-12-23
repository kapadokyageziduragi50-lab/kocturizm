import { readFileSync } from "node:fs";
import path from "node:path";
import { getBoardingPoints, isRental, type Tour } from "@/data/tours";
import { durationLabel, formatDateRange, formatPrice, hasPrice, tourPrice } from "./format";
import { buildDocx, type Para } from "./docx";
import { getCompany } from "./site-settings";

/** Tur programı Word belgesi (.docx): tur sayfasındaki program ve fiyat bilgilerinin indirilebilir/gönderilebilir hali. */
export function tourProgramDocx(tour: Tour): Buffer {
  const c = getCompany();
  const P: Para[] = [];
  const logo = readLogo();
  if (logo) P.push({ kind: "image", png: logo, widthPx: 1000, heightPx: 205, widthCm: 9, alt: `${c.agencyName} logosu` });
  P.push({ kind: "small", text: `${c.agencyName} · TÜRSAB Belge No: ${c.tursabBelgeNo} · Tel: ${c.telefon}` });
  P.push({ kind: "title", text: tour.title });
  P.push({ kind: "p", text: [tour.tourCode && `Tur kodu: ${tour.tourCode}`, durationLabel(tour.nights, tour.days, tour.durationText), `${tour.departureCity} çıkışlı`].filter(Boolean).join(" · ") });
  P.push({ kind: "p", bold: true, color: "C2410C", text: `Fiyat: ${tour.hotelOptions?.length ? "başlayan fiyatlarla " : ""}${tourPrice(tour)}${isRental(tour) || !hasPrice(tour) ? "" : ` / ${tour.priceUnit ?? "kişi başı"}`}${tour.oldPrice ? ` (önceki fiyat ${formatPrice(tour.oldPrice)})` : ""}` });
  if (tour.summary) P.push({ kind: "p", text: tour.summary });

  if (!isRental(tour) && tour.departures.length) {
    P.push({ kind: "h1", text: "Hareket Tarihleri" });
    for (const d of tour.departures.slice(0, 12)) P.push({ kind: "bullet", text: `${formatDateRange(d, tour.days)}${tour.departureLabel ? ` (${tour.departureLabel})` : ""}` });
  }
  const boarding = getBoardingPoints(tour);
  if (boarding.length) {
    P.push({ kind: "h1", text: tour.boardingTitle ?? "Tur Hareket Noktaları" });
    for (const b of boarding) P.push({ kind: "bullet", text: b });
  }
  if (tour.hotelOptions?.length) {
    P.push({ kind: "h1", text: "Otel Seçenekleri (kişi başı)" });
    for (const h of tour.hotelOptions) P.push({ kind: "bullet", text: `${h.name}: ${tourPrice(h)}${h.singlePrice ? ` · tek kişi: ${tourPrice({ price: h.singlePrice, priceEur: h.singlePriceEur })}` : ""}` });
  }

  P.push({ kind: "h1", text: tour.programTitle ?? "Gün Gün Tur Programı" });
  for (const d of tour.itinerary) {
    P.push({ kind: "h2", text: `${d.day}. Gün: ${d.title}` });
    for (const para of d.description.split(/\n{2,}/)) if (para.trim()) P.push({ kind: "p", text: para.trim() });
  }
  if (tour.programNote) P.push({ kind: "p", text: tour.programNote });

  if (tour.extraPackage) {
    const x = tour.extraPackage;
    P.push({ kind: "h1", text: x.title });
    for (const i of x.items) P.push({ kind: "bullet", text: `${i.text}: ${i.price}` });
    P.push({ kind: "p", text: `Ayrı ayrı alındığında toplam ${x.regularPrice} · ${x.packageLabel}: ${x.packagePrice}`, bold: true });
  }
  if (tour.included.length) { P.push({ kind: "h1", text: "Fiyata Dahil Olan Hizmetler" }); for (const x of tour.included) P.push({ kind: "bullet", text: x }); }
  if (tour.excluded.length) { P.push({ kind: "h1", text: "Fiyata Dahil Olmayan Hizmetler" }); for (const x of tour.excluded) P.push({ kind: "bullet", text: x }); }
  if (tour.extraInfo) {
    P.push({ kind: "h1", text: tour.extraInfo.title });
    for (const x of tour.extraInfo.items) P.push({ kind: "bullet", text: x });
    if (tour.extraInfo.note) P.push({ kind: "p", text: tour.extraInfo.note, bold: true });
  }
  if (tour.importantNotice?.length) {
    P.push({ kind: "h1", text: tour.importantNoticeTitle ?? "Tur Hakkında Önemli Bilgilendirme" });
    for (const x of tour.importantNotice) P.push({ kind: "p", text: x });
  }
  if (tour.documents) { P.push({ kind: "h1", text: "Gerekli Belgeler" }); P.push({ kind: "p", text: tour.documents }); }

  P.push({ kind: "h1", text: "Rezervasyon ve Bilgi" });
  P.push({ kind: "p", text: `Telefon / WhatsApp: ${c.telefon}${c.whatsapp && c.whatsapp !== c.telefon ? ` · WhatsApp: ${c.whatsapp}` : ""}` });
  P.push({ kind: "small", text: "Fiyatlar ve program bilgilendirme amaçlıdır; kesin bilgi rezervasyon sırasında ve paket tur sözleşmesinde yer alır." });
  return buildDocx(tour.title, P);
}

/** Word belgesinin başındaki logo (public/img/logo-word.png, 1000×205). Dosya yoksa logosuz üretilir. */
let logoCache: Buffer | null | undefined;
function readLogo(): Buffer | null {
  if (logoCache === undefined) { try { logoCache = readFileSync(path.join(process.cwd(), "public/img/logo-word.png")); } catch { logoCache = null; } }
  return logoCache;
}

/** İndirilen dosyanın adı: Türkçe karakterler sadeleştirilir. */
export const programFileName = (tour: Tour) => `${tour.slug}-tur-programi.docx`;
