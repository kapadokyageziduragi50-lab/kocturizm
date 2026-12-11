/**
 * 2027 resmi tatiller ve özel günler (arama kutusundaki takvim panelinde gösterilir).
 * Dini bayram tarihleri Diyanet takvimine dayanır; resmi duyuruyla kesinleşir, yıl başında kontrol edin.
 * `days`: birden çok günlük tatillerde gün sayısı; `half`: yarım gün (arife).
 */
export type SpecialDay = { date: string; name: string; kind: "resmi" | "ozel"; days?: number; half?: boolean };

export const specialDays2027: SpecialDay[] = [
  { date: "2027-01-01", name: "Yılbaşı", kind: "resmi" },
  { date: "2027-02-14", name: "Sevgililer Günü", kind: "ozel" },
  { date: "2027-03-08", name: "Ramazan Bayramı Arifesi", kind: "resmi", half: true },
  { date: "2027-03-08", name: "Dünya Kadınlar Günü", kind: "ozel" },
  { date: "2027-03-09", name: "Ramazan Bayramı", kind: "resmi", days: 3 },
  { date: "2027-03-18", name: "Çanakkale Zaferi ve Şehitleri Anma Günü", kind: "ozel" },
  { date: "2027-04-23", name: "Ulusal Egemenlik ve Çocuk Bayramı", kind: "resmi" },
  { date: "2027-05-01", name: "Emek ve Dayanışma Günü", kind: "resmi" },
  { date: "2027-05-09", name: "Anneler Günü", kind: "ozel" },
  { date: "2027-05-15", name: "Kurban Bayramı Arifesi", kind: "resmi", half: true },
  { date: "2027-05-16", name: "Kurban Bayramı", kind: "resmi", days: 4 },
  { date: "2027-05-19", name: "Atatürk'ü Anma, Gençlik ve Spor Bayramı", kind: "resmi" },
  { date: "2027-06-20", name: "Babalar Günü", kind: "ozel" },
  { date: "2027-07-15", name: "Demokrasi ve Millî Birlik Günü", kind: "resmi" },
  { date: "2027-08-30", name: "Zafer Bayramı", kind: "resmi" },
  { date: "2027-10-28", name: "Cumhuriyet Bayramı Arifesi", kind: "resmi", half: true },
  { date: "2027-10-29", name: "Cumhuriyet Bayramı", kind: "resmi" },
  { date: "2027-11-10", name: "Atatürk'ü Anma Günü", kind: "ozel" },
  { date: "2027-11-24", name: "Öğretmenler Günü", kind: "ozel" },
];

/** Takvimde işaretlenecek resmi tatil günleri (çok günlük bayramlar açılarak; arifeler dahil). */
export const officialHolidayDates2027: string[] = specialDays2027.filter((d) => d.kind === "resmi").flatMap((d) =>
  Array.from({ length: d.days ?? 1 }, (_, i) => new Date(Date.parse(d.date + "T00:00:00Z") + i * 86_400_000).toISOString().slice(0, 10)));

/** Takvimde ayrı renkle işaretlenecek özel günler (resmi tatille çakışanlar tatil rengiyle kalır). */
export const specialOnlyDates2027: string[] = specialDays2027.filter((d) => d.kind === "ozel" && !officialHolidayDates2027.includes(d.date)).map((d) => d.date);
