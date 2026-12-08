import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/ui";
import { TourForm } from "@/components/admin/TourForm";
import { requirePerm } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yeni Tur", robots: { index: false, follow: false } };

export default async function NewTourPage({ searchParams }: PageProps<"/yonetim/turlar/yeni">) {
  await requirePerm("tur.yaz");
  const sp = await searchParams;
  return (<><PageTitle title="Yeni Tur" /><TourForm error={typeof sp.hata === "string" ? sp.hata : undefined} /></>);
}
