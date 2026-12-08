import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { UnsubscribeButton } from "@/components/shared/UnsubscribeButton";
import { one } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Bülten Aboneliğinden Çık", robots: { index: false, follow: false } };

export default async function UnsubscribePage({ searchParams }: PageProps<"/bulten/iptal">) {
  const t = (await searchParams).t;
  const token = typeof t === "string" && /^[0-9a-f]{32}$/.test(t) ? t : "";
  const sub = token ? one<{ email: string }>("SELECT email FROM subscribers WHERE token = ?", token) : undefined;
  return (
    <>
      <PageHero title="Bülten Aboneliği" crumb="Bülten" />
      <div className="mx-auto max-w-xl px-4 py-12 text-center">
        {sub ? <UnsubscribeButton token={token} email={sub.email} /> : <p className="rounded-2xl border bg-white p-8 text-slate-700">Bu bağlantı geçersiz veya abonelik zaten sonlandırılmış.</p>}
      </div>
    </>
  );
}
