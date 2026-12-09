/** Standart iptal/iade kademeleri (data/tours.ts `standardCancel` metniyle aynı). Tura özel serbest metinli politikalar için yalnızca ÖNERİdir. */
export function refundPercent(daysBefore: number, dayTrip: boolean | { minDays: number; refundPercent: number } = false) {
  if (typeof dayTrip === "object") return daysBefore >= dayTrip.minDays ? dayTrip.refundPercent : 0;
  // Günübirlik turlar: 72 saat (3 gün) öncesine kadar %20 kesinti; sonrası belgelenebilir zarara göre yöneticice belirlenir
  if (dayTrip) return daysBefore >= 3 ? 80 : 0;
  if (daysBefore >= 30) return 90;
  if (daysBefore >= 15) return 60;
  if (daysBefore >= 7) return 30;
  return 0;
}
export const suggestedRefund = (paidAmount: number, daysBefore: number, dayTrip: boolean | { minDays: number; refundPercent: number } = false) => Math.round(paidAmount * refundPercent(daysBefore, dayTrip)) / 100;
