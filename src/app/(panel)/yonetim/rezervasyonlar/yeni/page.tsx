import type { Metadata } from "next";
import { AdminReservationForm } from "@/components/admin/AdminReservationForm";
import { PageTitle } from "@/components/admin/ui";
import { getBoardingPoints, getGroupOfCategory } from "@/data/tours";
import { requirePerm } from "@/lib/auth";
import { getTours } from "@/lib/tour-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yeni Rezervasyon", robots: { index: false, follow: false } };

export default async function NewReservationPage() {
  await requirePerm("rezervasyon.yaz");
  const tours = getTours().filter((t) => t.departures.length).map((t) => ({ slug: t.slug, title: t.title, departures: t.departures, boarding: getBoardingPoints(t), foreign: ["yurtdisi"].includes(getGroupOfCategory(t.category)), maxPeople: t.maxPeople }));
  return (<><PageTitle title="Müşteri Adına Rezervasyon" sub="Telefonla veya şubede alınan rezervasyonları buradan girin" /><AdminReservationForm tours={tours} /></>);
}
