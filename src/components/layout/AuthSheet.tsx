"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { actionButton } from "@/components/shared/styles";
import { loginUser, registerUser } from "@/lib/actions";
import { cn } from "@/lib/utils";

const input = "h-12 w-full rounded-lg border border-slate-300 px-3 text-sm outline-none placeholder:text-slate-400 focus:border-action focus:ring-4 focus:ring-action/15";
const label = "mb-1 block text-xs font-bold text-slate-700";
const doc = "font-semibold text-navy underline";
const EMAIL_KEY = "nk_remember_email";

export function AuthSheet({ open, onOpenChange, onAuth, agencyName, initialMode = "giris" }: { open: boolean; onOpenChange: (o: boolean) => void; onAuth: (name: string) => void; agencyName: string; initialMode?: "giris" | "uye" }) {
  const [mode, setMode] = useState<"giris" | "uye">(initialMode);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [pending, start] = useTransition();
  const [email, setEmail] = useState("");
  const [remember, setRemember] = useState(false);

  // "Beni hatırla" daha önce işaretlendiyse e-posta alanı hazır gelir
  useEffect(() => {
    const t = setTimeout(() => { try { const v = localStorage.getItem(EMAIL_KEY); if (v) { setEmail(v); setRemember(true); } } catch { /* yoksay */ } }, 0);
    return () => clearTimeout(t);
  }, []);

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const mail = String(f.get("email")), password = String(f.get("password"));
    setError("");
    start(async () => {
      const r = mode === "giris"
        ? await loginUser({ email: mail, password, remember })
        : await registerUser({ firstName: String(f.get("firstName") ?? ""), lastName: String(f.get("lastName") ?? ""), phone: String(f.get("phone") ?? ""), email: mail, password, marketing: f.get("marketing") === "on" });
      if (r.ok && mode === "giris") { try { if (remember) localStorage.setItem(EMAIL_KEY, mail); else localStorage.removeItem(EMAIL_KEY); } catch { /* yoksay */ } }
      if (r.ok) { onAuth(r.name); onOpenChange(false); } else setError(r.error);
    });
  }

  const uye = mode === "uye";
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="overflow-y-auto p-6">
        <SheetTitle className="text-2xl font-extrabold text-navy">{uye ? "Üye Ol" : "ÜYE GİRİŞİ"}</SheetTitle>
        {!uye && <p className="-mt-1 text-sm text-slate-500">Üyelik bilgilerinizi girip giriş yapabilirsiniz.</p>}
        {uye && <p className="-mt-1 text-sm text-slate-500">{agencyName} ailesine katıl, kampanyalardan haberdar ol.</p>}
        <div className="flex rounded-xl bg-slate-100 p-1 text-sm font-semibold">
          {(["giris", "uye"] as const).map((m) => (
            <button key={m} type="button" onClick={() => { setMode(m); setError(""); setShow(false); }} className={cn("h-10 flex-1 rounded-lg", mode === m ? "bg-white text-navy shadow" : "text-slate-600")}>{m === "giris" ? "Giriş Yap" : "Üye Ol"}</button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-4">
          {uye && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div><label htmlFor="ad" className={label}>Adınız *</label><input id="ad" name="firstName" required minLength={2} maxLength={40} placeholder="Adınızı Giriniz" className={input} autoComplete="given-name" /></div>
                <div><label htmlFor="soyad" className={label}>Soyadınız *</label><input id="soyad" name="lastName" required minLength={2} maxLength={40} placeholder="Soyadınızı Giriniz" className={input} autoComplete="family-name" /></div>
              </div>
              <div><label htmlFor="tel" className={label}>Cep Telefon Numaranız *</label><input id="tel" name="phone" type="tel" inputMode="tel" required placeholder="Cep Telefon Numaranızı Giriniz" className={input} autoComplete="tel" /></div>
            </>
          )}
          <div><label htmlFor="eposta" className={label}>E-Posta{uye ? " *" : ""}</label><input id="eposta" name="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-Posta Adresinizi Giriniz" className={input} autoComplete="email" /></div>
          <div>
            <label htmlFor="sifre" className={label}>Şifre{uye ? " * (en az 8 karakter)" : ""}</label>
            <div className="relative">
              <input id="sifre" name="password" type={show ? "text" : "password"} required minLength={uye ? 8 : 1} placeholder="Şifrenizi Giriniz" className={cn(input, "pr-12")} autoComplete={uye ? "new-password" : "current-password"} />
              <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Şifreyi gizle" : "Şifreyi göster"} aria-pressed={show} className="absolute right-0 top-0 inline-flex size-12 items-center justify-center text-slate-400 hover:text-navy">
                {show ? <EyeOff className="size-5" aria-hidden /> : <Eye className="size-5" aria-hidden />}
              </button>
            </div>
          </div>
          {uye && (
            <>
              <label className="flex items-start gap-3 text-sm leading-relaxed text-slate-700">
                <input type="checkbox" name="marketing" className="mt-1 size-5 shrink-0 accent-[#0b2a5b]" />
                <span>{agencyName}&apos;in sunduğu hizmet, reklam, ilan, kampanya ve faaliyetleri hakkında; tarafıma bilgilendirme yapılmasına ve tarafımla 6563 Sayılı Kanun uyarınca ticari elektronik iletiler paylaşılmasına onay veriyorum ve verdiğim onayı iptal etmek istersem, bu durumu {agencyName}&apos;in iletişim kanallarına bildirmeyi kabul ediyorum.</span>
              </label>
              <p className="text-sm leading-relaxed text-slate-500">
                Kişisel verileriniz, <Link href="/bilgilendirme/kvkk-aydinlatma-metni" target="_blank" className={doc}>Aydınlatma Metni</Link> kapsamında işlenmektedir. Üye ol butonuna basarak <Link href="/bilgilendirme/kvkk-aydinlatma-metni" target="_blank" className={doc}>Aydınlatma Metni</Link>&apos;ni okuduğunuzu ve <Link href="/bilgilendirme/uyelik-sozlesmesi" target="_blank" className={doc}>Üyelik Sözleşmesi</Link>&apos;ni kabul ettiğiniz düşünülecektir.
              </p>
            </>
          )}
          {!uye && (
            <div className="flex items-center justify-between gap-3 text-sm">
              <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-slate-700"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="size-5 accent-[#0b2a5b]" /> Beni Hatırla</label>
              <Link href="/sifre-sifirla" onClick={() => onOpenChange(false)} className="font-semibold text-navy hover:underline">Şifremi Unuttum</Link>
            </div>
          )}
          {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
          <button type="submit" disabled={pending} className={cn(actionButton, "w-full")}>{pending ? "Bekleyin…" : uye ? "HEMEN ÜYE OL" : "GİRİŞ YAP"}</button>
          <p className="border-t pt-4 text-center text-sm text-slate-500">
            {uye ? "Zaten bir hesabınız mı var? " : "Hesabınız Yok mu? "}
            <button type="button" onClick={() => { setMode(uye ? "giris" : "uye"); setError(""); setShow(false); }} className="font-semibold text-navy underline">{uye ? "Giriş Yapın" : "Kayıt Olun"}</button>
          </p>
        </form>
      </SheetContent>
    </Sheet>
  );
}
