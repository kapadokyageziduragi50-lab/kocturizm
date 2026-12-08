export default function Loading() {
  return (
    <div role="status" aria-label="Yükleniyor" className="mx-auto max-w-7xl animate-pulse px-4 py-10">
      <div className="mb-6 h-10 w-1/3 rounded-lg bg-slate-200" />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-72 rounded-2xl bg-slate-100" />)}</div>
    </div>
  );
}
