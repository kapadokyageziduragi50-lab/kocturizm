import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { deletePostAction, savePostAction } from "@/lib/admin-content";
import { requirePerm } from "@/lib/auth";
import { getPost, listPosts, POST_KINDS } from "@/lib/content-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Blog / Rehber / Vize", robots: { index: false, follow: false } };
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";

export default async function ContentAdminPage({ searchParams }: PageProps<"/yonetim/icerik">) {
  await requirePerm("icerik");
  const sp = await searchParams;
  const posts = listPosts(undefined, true);
  const p = typeof sp.duzenle === "string" ? getPost(sp.duzenle, true) : undefined;
  return (
    <>
      <PageTitle title="Blog, Kent Rehberi ve Vize" sub="Yayınlanan yazılar /blog sayfasında görünür" />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Kaydedildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Yazılar">
          <ul className="divide-y">{posts.length === 0 && <li className="p-6 text-center text-slate-500">Henüz yazı yok.</li>}
            {posts.map((x) => (
              <li key={x.slug} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
                <div><p className="font-bold text-navy">{x.title}</p><p className="text-slate-500">{POST_KINDS[x.kind]} · {x.published ? "yayında" : "taslak"}</p></div>
                <div className="flex gap-2"><Link href={`/yonetim/icerik?duzenle=${x.slug}`} className="inline-flex h-10 items-center rounded-lg border px-3 font-semibold text-navy">Düzenle</Link>
                  <form action={deletePostAction}><input type="hidden" name="slug" value={x.slug} /><button className="h-10 rounded-lg border border-rose-200 px-3 font-semibold text-rose-700">Sil</button></form></div>
              </li>))}</ul>
        </Card>
        <Card title={p ? "Yazıyı düzenle" : "Yeni yazı"}>
          <form key={p?.slug ?? "yeni"} action={savePostAction} className="space-y-3 p-5">
            {p && <input type="hidden" name="slug" value={p.slug} />}
            <div><label htmlFor="pk" className={lab}>Tür</label><select id="pk" name="kind" defaultValue={p?.kind ?? "blog"} className={inp}>{Object.entries(POST_KINDS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label htmlFor="pt" className={lab}>Başlık</label><input id="pt" name="title" required maxLength={160} defaultValue={p?.title} className={inp} /></div>
            <div><label htmlFor="ps" className={lab}>Kısa özet</label><input id="ps" name="summary" maxLength={300} defaultValue={p?.summary} className={inp} /></div>
            <div><label htmlFor="pb" className={lab}>İçerik (boş satır = yeni paragraf)</label><textarea id="pb" name="body" required rows={12} maxLength={20000} defaultValue={p?.body} className="w-full rounded-lg border p-3 text-sm" /></div>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="published" defaultChecked={p ? !!p.published : true} className="size-4" /> Yayında</label>
            <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Kaydet</button>
          </form>
        </Card>
      </div>
    </>
  );
}
