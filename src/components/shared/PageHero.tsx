import Image from "next/image";
import Link from "next/link";

/** image.oval: fotoğrafın sol kenarı degrade yerine oval kesilir (mobilde tam zemin). image.half: yüksek konu (bina gibi) kesilmesin diye fotoğraf masaüstünde yalnızca sağ yarıyı kaplar. image verilirse sağ tarafta fotoğraf görünür; soldan sağa lacivert degrade ile başlıkla kaynaşır. */
export function PageHero({ title, description, crumb, image }: { title: string; description?: string; crumb: string; image?: { src: string; alt: string; position?: string; half?: boolean; oval?: boolean } }) {
  const mask = image?.oval ? undefined : `linear-gradient(to right, transparent, #000 ${image?.half ? 35 : 55}%)`;
  return (
    <section className={`relative overflow-hidden bg-gradient-to-b from-navy to-navy-light py-10 text-white ${image ? "min-h-64 sm:min-h-80 sm:py-16" : ""}`}>
      {image && (
        <div className={`absolute inset-y-0 right-0 w-full ${image.oval ? "sm:w-[54%]" : image.half ? "sm:w-[68%] lg:w-[54%]" : "sm:w-[68%]"} ${image.oval ? "overflow-hidden sm:border-l-4 sm:border-white/90 sm:[border-radius:32%_0_0_32%/50%_0_0_50%]" : ""}`} style={{ maskImage: mask, WebkitMaskImage: mask }}>
          <Image src={image.src} alt={image.alt} fill priority sizes="(min-width: 640px) 68vw, 100vw" className="object-cover" style={{ objectPosition: image.position ?? "center 50%" }} />
          <div className={`absolute inset-0 max-sm:bg-navy/60 ${image.oval ? "" : "bg-gradient-to-r from-navy/60 to-transparent"}`} aria-hidden />
        </div>
      )}
      <div className="relative mx-auto max-w-7xl px-4">
        <nav aria-label="Konum" className="mb-3 text-sm text-white/70"><Link href="/" className="hover:underline">Ana Sayfa</Link> / <span className="text-white">{crumb}</span></nav>
        <h1 className="text-3xl font-extrabold sm:text-4xl">{title}</h1>
        {description && <p className={`mt-2 max-w-2xl text-white/85 ${image?.oval ? "sm:max-w-[44%]" : ""}`}>{description}</p>}
      </div>
    </section>
  );
}
