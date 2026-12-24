/** Birincil aksiyon (turuncu) buton sınıfları — yalnızca rezervasyon/arama aksiyonlarında kullanılır. */
export const actionButton =
  "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-white shadow-sm transition-colors hover:bg-action-dark focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-action/30 disabled:opacity-50";

/** actionButton ile birlikte kullanılır: turuncu degrade (açıktan koyuya), üzerine gelince parlar. */
export const actionGradient = "bg-gradient-to-r from-orange-400 via-action to-action-dark transition hover:brightness-110";
