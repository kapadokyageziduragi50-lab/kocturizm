import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { listPosts, POST_KINDS, type PostKind } from "@/lib/content-store";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Blog, Kent Rehberi ve Vize Bilgileri", description: "Seyahat önerileri, kent rehberleri ve vize bilgileri." };

export default async function BlogPage({ searchParams }: PageProps<"/blog">) {
  const sp = await searchParams;
  const kind = typeof sp.tur === "string" && sp.tur in POST_KINDS ? (sp.tur as PostKind) : undefined;
  const posts = listPosts(kind);
  const tab = "inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-semibold";
  return (
    <>
      <PageHero title="Blog ve Rehberler" crumb="Blog" description="Seyahat önerileri, kent rehberleri ve vize bilgileri." />
      <div className="mx-auto max-w-5xl px-4 py-10">
        <nav aria-label="Yazı türleri" className="mb-6 flex flex-wrap gap-2">
          <Link href="/blog" className={cn(tab, !kind ? "border-navy bg-navy text-white" : "bg-white text-navy")}>Tümü</Link>
          {Object.entries(POST_KINDS).map(([k, v]) => <Link key={k} href={`/blog?tur=${k}`} className={cn(tab, kind === k ? "border-navy bg-navy text-white" : "bg-white text-navy")}>{v}</Link>)}
        </nav>
        {posts.length === 0 ? <p className="rounded-2xl border bg-white p-10 text-center text-slate-600">Henüz yazı yayınlanmadı.</p> : (
          <ul className="grid gap-5 md:grid-cols-2">{posts.map((p) => (
            <li key={p.slug} className="rounded-2xl border bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase text-action-dark">{POST_KINDS[p.kind]}</p>
              <h2 className="mt-1 text-xl font-extrabold text-navy"><Link href={`/blog/${p.slug}`} className="hover:underline">{p.title}</Link></h2>
              <p className="mt-2 text-sm text-slate-600">{p.summary}</p>
            </li>))}</ul>)}
      </div>
    </>
  );
}
