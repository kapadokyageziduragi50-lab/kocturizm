import { cn } from "@/lib/utils";

const MONTHS = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const short = (n: number) => { const a = Math.abs(n); const s = a >= 1e6 ? `${(a / 1e6).toFixed(1)}M` : a >= 1e3 ? `${Math.round(a / 1e3)}B` : String(Math.round(a)); return (n < 0 ? "-" : "") + s; };
const tl = (n: number) => `₺${new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 0 }).format(n)}`;

/** Aylık gelir/gider sütunları + net kâr çizgisi (sunucuda çizilen SVG; veri tablosu da altında verilir). */
export function MonthlyChart({ data }: { data: { month: number; income: number; expense: number; net: number }[] }) {
  const W = 760, H = 300, L = 52, R = 12, T = 16, B = 30;
  const vals = data.flatMap((d) => [d.income, d.expense, d.net]);
  const max = Math.max(1, ...vals), min = Math.min(0, ...vals);
  const span = max - min || 1;
  const y = (v: number) => T + ((max - v) / span) * (H - T - B);
  const step = (W - L - R) / 12, bw = Math.min(16, step / 3);
  const ticks = Array.from({ length: 5 }, (_, i) => min + (span * i) / 4);
  const line = data.map((d, i) => `${i ? "L" : "M"}${L + step * i + step / 2},${y(d.net)}`).join(" ");
  const empty = vals.every((v) => v === 0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Aylık gelir, gider ve net kâr grafiği" className="h-auto w-full">
        {ticks.map((t) => (<g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="#e2e8f0" /><text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#64748b">{short(t)}</text></g>))}
        <line x1={L} x2={W - R} y1={y(0)} y2={y(0)} stroke="#94a3b8" />
        {data.map((d, i) => {
          const cx = L + step * i + step / 2;
          return (
            <g key={d.month}>
              <title>{`${MONTHS[i]}: gelir ${tl(d.income)}, gider ${tl(d.expense)}, net ${tl(d.net)}`}</title>
              <rect x={cx - bw - 1} y={Math.min(y(d.income), y(0))} width={bw} height={Math.abs(y(0) - y(d.income))} rx="2" fill="#10b981" />
              <rect x={cx + 1} y={Math.min(y(d.expense), y(0))} width={bw} height={Math.abs(y(0) - y(d.expense))} rx="2" fill="#f43f5e" />
              <text x={cx} y={H - 10} textAnchor="middle" fontSize="11" fill="#475569">{MONTHS[i]}</text>
            </g>
          );
        })}
        <path d={line} fill="none" stroke="#0b2a5b" strokeWidth="2.5" strokeLinejoin="round" />
        {data.map((d, i) => <circle key={d.month} cx={L + step * i + step / 2} cy={y(d.net)} r="3.5" fill={d.net >= 0 ? "#0b2a5b" : "#dc2626"} />)}
        {empty && <text x={W / 2} y={H / 2} textAnchor="middle" fontSize="14" fill="#94a3b8">Bu yıl için henüz veri yok</text>}
      </svg>
      <figcaption className="mt-2 flex flex-wrap gap-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-1"><i className="inline-block size-3 rounded bg-emerald-500" /> Gelir</span>
        <span className="inline-flex items-center gap-1"><i className="inline-block size-3 rounded bg-rose-500" /> Gider</span>
        <span className="inline-flex items-center gap-1"><i className="inline-block h-0.5 w-4 bg-navy" /> Net kâr/zarar</span>
      </figcaption>
    </figure>
  );
}

/** Yatay çubuk: değerler pozitif/negatif olabilir (kâr yeşil, zarar kırmızı). */
export function HBars({ rows }: { rows: { label: string; value: number }[] }) {
  const max = Math.max(1, ...rows.map((r) => Math.abs(r.value)));
  return (
    <ul className="space-y-3">
      {rows.length === 0 && <li className="text-sm text-slate-500">Veri yok.</li>}
      {rows.map((r) => (
        <li key={r.label}>
          <div className="mb-1 flex justify-between gap-3 text-sm"><span className="truncate text-slate-700">{r.label}</span><b className={cn(r.value >= 0 ? "text-emerald-700" : "text-rose-700")}>{tl(r.value)}</b></div>
          <div className="h-2.5 rounded-full bg-slate-100"><div className={cn("h-2.5 rounded-full", r.value >= 0 ? "bg-emerald-500" : "bg-rose-500")} style={{ width: `${(Math.abs(r.value) / max) * 100}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
