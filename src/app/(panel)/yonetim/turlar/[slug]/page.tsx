import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/ui";
import { TourForm } from "@/components/admin/TourForm";
import { removeTour } from "@/lib/admin-actions";
import { requirePerm } from "@/lib/auth";
import { getRawTour } from "@/lib/tour-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Tur Düzenle", robots: { index: false, follow: false } };

export default async function EditTourPage({ params, searchParams }: PageProps<"/yonetim/turlar/[slug]">) {
  await requirePerm("tur.yaz");
  const { slug } = await params;
  const t = getRawTour(slug);
  if (!t) notFound();
  const sp = await searchParams;
  return (
    <>
      <PageTitle title="Tur Düzenle" sub={t.raw.title} actions={
        <form action={removeTour}><input type="hidden" name="slug" value={t.raw.slug} /><button className="h-11 rounded-xl border border-rose-300 px-5 text-sm font-bold text-rose-700 hover:bg-rose-50">Turu Sil</button></form>} />
      <TourForm tour={t.raw} active={t.active} error={typeof sp.hata === "string" ? sp.hata : undefined} />
    </>
  );
}
