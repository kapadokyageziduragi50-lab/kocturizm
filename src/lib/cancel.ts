/** Standart iptal/iade kademeleri (data/tours.ts `standardCancel` metniyle aynı). Tura özel serbest metinli politikalar için yalnızca ÖNERİdir. */
export function refundPercent(daysBefore: number) {
  if (daysBefore >= 30) return 90;
  if (daysBefore >= 15) return 60;
  if (daysBefore >= 7) return 30;
  return 0;
}
export const suggestedRefund = (paidAmount: number, daysBefore: number) => Math.round(paidAmount * refundPercent(daysBefore)) / 100;
