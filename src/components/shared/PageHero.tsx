import Link from "next/link";

export function PageHero({ title, description, crumb }: { title: string; description?: string; crumb: string }) {
  return (
    <section className="bg-gradient-to-b from-navy to-navy-light py-10 text-white">
      <div className="mx-auto max-w-7xl px-4">
        <nav aria-label="Konum" className="mb-3 text-sm text-white/70"><Link href="/" className="hover:underline">Ana Sayfa</Link> / <span className="text-white">{crumb}</span></nav>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-white/85">{description}</p>}
      </div>
    </section>
  );
}
