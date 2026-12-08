import type { Metadata } from "next";
import { PageHero } from "@/components/shared/PageHero";
import { TursabTrust } from "@/components/home/TursabTrust";
import { getCompany } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Hakkımızda" };

export default function AboutPage() {
  const company = getCompany();
  return (
    <>
      <PageHero title="Hakkımızda" crumb="Hakkımızda" />
      <div className="mx-auto max-w-4xl space-y-10 px-4 py-10">
        {/* Taslak metin: gerçek şirket hikâyesi ile değiştirilmelidir. */}
        <div className="space-y-3 text-slate-700">
          <p>{company.legalName}, Kapadokya&apos;dan Karadeniz&apos;e, GAP bölgesinden Ege&apos;ye uzanan yurtiçi paket turlarıyla misafirlerine güvenli ve konforlu bir seyahat deneyimi sunar.</p>
          <p>TÜRSAB belgeli acenta olarak tüm turlarımızı Paket Tur Sözleşmeleri Yönetmeliği&apos;ne uygun şekilde, fiyat ve koşulları baştan açık biçimde sunarak düzenleriz.</p>
        </div>
        <TursabTrust />
      </div>
    </>
  );
}
