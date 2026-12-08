import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { PasswordResetForm } from "@/components/shared/PasswordResetForm";

export const metadata: Metadata = { title: "Şifre Sıfırlama", robots: { index: false, follow: false } };

export default async function ResetPage({ searchParams }: PageProps<"/sifre-sifirla">) {
  const t = (await searchParams).t;
  const token = typeof t === "string" && /^[0-9a-f]{48}$/.test(t) ? t : undefined;
  return (
    <>
      <PageHero title="Şifre Sıfırlama" crumb="Şifre Sıfırlama" />
      <div className="mx-auto max-w-md px-4 py-12"><PasswordResetForm token={token} /></div>
    </>
  );
}
