"use client";

/** İki tutamaçlı aralık seçici (alt ve üst sınır). */
export function DualRange({ min, max, step, low, high, onChange, labelLow, labelHigh }: { min: number; max: number; step: number; low: number; high: number; onChange: (low: number, high: number) => void; labelLow: string; labelHigh: string }) {
  const pct = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="dual-range relative mx-1 my-2 h-6">
      <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-slate-200" />
      <div className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-action" style={{ left: `${pct(low)}%`, right: `${100 - pct(high)}%` }} />
      <input type="range" aria-label={labelLow} min={min} max={max} step={step} value={low} onChange={(e) => onChange(Math.min(+e.target.value, high - step), high)} />
      <input type="range" aria-label={labelHigh} min={min} max={max} step={step} value={high} onChange={(e) => onChange(low, Math.max(+e.target.value, low + step))} />
    </div>
  );
}
