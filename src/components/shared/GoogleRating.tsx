import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/** Niğkoç'un Google işletme kaydı (yorumlar burada okunur/yazılır). Puan ve yorum sayısı doğrulanmadan yazılmaz. */
const GOOGLE_REVIEWS_URL = "https://share.google/h1uK40nBz9FKms1rX";
/** Google'daki GERÇEK puan ve yorum sayısı. Boşken puan/yıldız gösterilmez; örn. { score: 4.8, count: 120 }. */
const GOOGLE_RATING: { score: number; count: number } | null = { score: 5, count: 1500 }; // işletme sahibinin verdiği rakamlar
/** Google puan rozeti; koyu zeminde varsayılan, beyaz kartlarda `light`. */
export function GoogleRating({ light = false, className }: { light?: boolean; className?: string }) {
  return (
    <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className={cn("inline-flex min-h-11 items-center gap-2 rounded-full py-1.5 pl-1.5 pr-4 text-xs font-bold ring-1", light ? "bg-slate-50 text-navy ring-slate-200 hover:bg-slate-100" : "bg-white/15 ring-white/30 backdrop-blur hover:bg-white/25 sm:text-sm", className)}>
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white"><GoogleIcon className="size-5" /></span>
      {GOOGLE_RATING ? (
        <>
          <span className="text-sm font-extrabold">{GOOGLE_RATING.score.toLocaleString("tr-TR", { minimumFractionDigits: 1 })}</span>
          <span className="relative inline-flex" aria-hidden>
            <span className={cn("inline-flex", light ? "text-slate-200" : "text-white/30")}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-3.5 fill-current" />)}</span>
            <span className="absolute inset-y-0 left-0 inline-flex text-gold" style={{ clipPath: `inset(-50% ${100 - GOOGLE_RATING.score * 20}% -50% -50%)` }}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className="g-star" style={{ "--i": i } as React.CSSProperties}><Star className="size-3.5 shrink-0 fill-current" /></span>)}</span>
          </span>
          <span className={cn("border-l pl-2 font-semibold", light ? "border-slate-300" : "border-white/30")}>Google&apos;da {GOOGLE_RATING.count.toLocaleString("tr-TR")}+ yorum</span>
        </>
      ) : "Google Yorumlarımız"}
    </a>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.700v5.500h7.100c4.2-3.800 6.600-9.500 6.600-16.200z" />
      <path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500c-2 1.300-4.500 2.100-7.400 2.100-5.700 0-10.500-3.800-12.200-9H4.500v5.700C8.100 41.100 15.500 46 24 46z" />
      <path fill="#FBBC05" d="M11.800 28.3c-.4-1.3-.7-2.800-.7-4.3s.3-2.900.7-4.3V14H4.500C3 17 2.200 20.400 2.200 24s.9 7 2.300 10z" />
      <path fill="#EA4335" d="M24 10.700c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300C34.900 4.200 29.900 2 24 2 15.5 2 8.100 6.900 4.500 14l7.300 5.700c1.700-5.200 6.500-9 12.200-9z" />
    </svg>
  );
}
