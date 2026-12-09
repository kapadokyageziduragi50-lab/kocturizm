// Niğkoç logosu: Noel Baba geyikli kızağıyla uçarak gelir ve "Travel" şeridine konar.
// Saf CSS animasyonu (JS yok); "hareketi azalt" ayarında Noel Baba doğrudan yerinde durur.
// Noel Baba, logo dosyasındaki kendi pikselleriyle çizilir: logo iki katman olur (Baba'sız taban + Baba kesiti).

const SRC = "/img/logo-kis.webp";
// Baba'nın logo üzerindeki ana hattı (logo koordinatı = 640 + x/3, 120 + y/3)
const OUTLINE = [[150, 300], [165, 262], [205, 238], [255, 230], [288, 210], [300, 185], [316, 158], [345, 140], [395, 138], [434, 163], [452, 215], [462, 262], [492, 290], [492, 325], [472, 338], [440, 362], [448, 395], [425, 408], [300, 402], [245, 402], [240, 368], [215, 352], [158, 340]];
const pts = OUTLINE.map(([x, y]) => `${(640 + x / 3).toFixed(1)},${(120 + y / 3).toFixed(1)}`).join(" ");
// Kesit, tabandaki delikten 1,2 birim büyük çizilir (dikiş izi kalmasın)
const cx = OUTLINE.reduce((a, p) => a + p[0], 0) / OUTLINE.length, cy = OUTLINE.reduce((a, p) => a + p[1], 0) / OUTLINE.length;
const grow = 1.2 * 3;
const bigPts = OUTLINE.map(([x, y]) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return `${(640 + (x + (dx / d) * grow) / 3).toFixed(1)},${(120 + (y + (dy / d) * grow) / 3).toFixed(1)}`; }).join(" ");

const SPARKS: [number, number, number][] = [[-52, -50, 0], [60, -58, 0.12], [-70, 4, 0.06], [78, -6, 0.2], [-30, -78, 0.16], [30, 34, 0.1]];

function Deer({ lead }: { lead?: boolean }) {
  return (
    <g>
      <path d="M18 8 L36 20 L46 13 M10 10 L28 25 L40 22" stroke="#7c2d12" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M-16 8 L-36 17 L-47 10 M-9 10 L-26 23 L-40 20" stroke="#7c2d12" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M16 -6 Q30 -14 34 -30" stroke="#92400e" strokeWidth="11" strokeLinecap="round" fill="none" />
      <ellipse cx="0" cy="0" rx="29" ry="14" fill="#a16207" />
      <ellipse cx="2" cy="6" rx="22" ry="7" fill="#fde68a" opacity=".55" />
      <circle cx="-30" cy="-5" r="4.5" fill="#fff" />
      <ellipse cx="41" cy="-35" rx="12" ry="8.5" fill="#92400e" transform="rotate(-18 41 -35)" />
      <ellipse cx="33" cy="-42" rx="4" ry="2.4" fill="#92400e" transform="rotate(-50 33 -42)" />
      <circle cx="43" cy="-39" r="1.8" fill="#111827" />
      <circle cx="52.5" cy="-32" r={lead ? 4.6 : 3.2} fill={lead ? "#ef4444" : "#431407"} />
      {lead && <circle cx="52.5" cy="-32" r="9" fill="#ef4444" opacity=".35" />}
      <path d="M38 -43 L33 -60 M33 -60 L24 -64 M33 -60 L36 -70 M45 -44 L51 -59 M51 -59 L60 -62 M51 -59 L48 -68" stroke="#78350f" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <path d="M-4 -12 Q10 -6 18 -4" stroke="#dc2626" strokeWidth="3" fill="none" />
    </g>
  );
}

export function AnimatedLogo({ label, className }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 900 300" role="img" aria-label={label} className={`nk-logo relative z-10 overflow-visible ${className ?? ""}`}>
      <defs>
        <mask id="nk-hole" maskUnits="userSpaceOnUse" x="-20" y="-20" width="940" height="340">
          <rect x="-20" y="-20" width="940" height="340" fill="#fff" />
          <polygon points={pts} fill="#000" />
        </mask>
        <clipPath id="nk-santa-clip"><polygon points={bigPts} /></clipPath>
      </defs>

      {/* Taban: Noel Baba'sız logo */}
      <image href={SRC} width="900" height="300" mask="url(#nk-hole)" />

      {/* Kızak + geyikler (Baba kızaktan atlayınca uçup gider) */}
      <g className="nk-fly" aria-hidden="true">
        <g className="nk-rope" stroke="#fbbf24" strokeWidth="2.2" fill="none">
          <path d="M820 262 Q840 256 862 250 M890 246 Q912 242 936 236 M966 232 Q990 228 1012 222" />
        </g>
        <path d="M672 282 Q668 258 692 258 L820 256 Q842 256 836 276 Q824 298 786 298 L706 298 Q680 298 672 282 Z" fill="#b91c1c" stroke="#fbbf24" strokeWidth="3" />
        <path d="M660 306 Q634 306 640 280 M664 306 L812 306 Q840 306 846 282" stroke="#cbd5e1" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M700 298 L698 306 M780 298 L782 306" stroke="#cbd5e1" strokeWidth="4" strokeLinecap="round" />
        <g className="nk-deer" style={{ animationDelay: "0s" }}><g transform="translate(884 240) scale(.78)"><Deer /></g></g>
        <g className="nk-deer" style={{ animationDelay: ".12s" }}><g transform="translate(962 232) scale(.78)"><Deer /></g></g>
        <g className="nk-deer" style={{ animationDelay: ".24s" }}><g transform="translate(1040 224) scale(.78)"><Deer lead /></g></g>
      </g>

      {/* Noel Baba: logodaki kendi pikselleri */}
      <g className="nk-santa" clipPath="url(#nk-santa-clip)">
        <image href={SRC} width="900" height="300" />
      </g>

      {/* Konuş: kar tozu */}
      <g aria-hidden="true" transform="translate(748 224)">
        {SPARKS.map(([x, y, d], i) => (
          <path key={i} className="nk-spark" style={{ animationDelay: `${4.66 + d}s`, transformOrigin: `${x}px ${y}px` }} transform={`translate(${x} ${y})`} d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z" fill="#fde68a" stroke="#fff" strokeWidth="1.2" />
        ))}
        <ellipse className="nk-puff" cx="-6" cy="52" rx="62" ry="9" fill="#fff" />
      </g>
    </svg>
  );
}
