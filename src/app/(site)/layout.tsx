import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ChatBubble } from "@/components/shared/ChatBubble";
import { Analytics } from "@/components/shared/Analytics";
import { CompareBar } from "@/components/shared/CompareBar";
import { CookieBanner } from "@/components/shared/CookieBanner";
import { PromoBanner } from "@/components/layout/PromoBanner";
import { getPromo, getSiteInfo } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  const info = getSiteInfo();
  const promo = getPromo();
  return (
    <>
      {promo && <PromoBanner promo={promo} />}
      <Header info={info} />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatBubble whatsappUrl={info.whatsappUrl} />
      <CookieBanner />
      <CompareBar />
      <Analytics />
    </>
  );
}
