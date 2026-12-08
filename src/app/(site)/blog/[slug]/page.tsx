import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/shared/PageHero";
import { getPost, POST_KINDS } from "@/lib/content-store";

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const p = getPost((await params).slug);
  return p ? { title: p.title, description: p.summary } : {};
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const p = getPost((await params).slug);
  if (!p) notFound();
  return (
    <>
      <PageHero title={p.title} crumb={POST_KINDS[p.kind]} />
      <article className="mx-auto max-w-3xl space-y-4 px-4 py-10 text-slate-700">
        {p.body.split(/\n\s*\n/).map((para, i) => <p key={i} className="whitespace-pre-line leading-relaxed">{para}</p>)}
      </article>
    </>
  );
}
