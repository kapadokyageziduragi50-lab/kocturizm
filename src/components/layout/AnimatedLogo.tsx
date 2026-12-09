// Niğkoç logosu: Noel Baba geyikli kızağıyla uçarak gelir, kızaktan takla atarak atlar ve "Travel" şeridine konar.
// Saf CSS/SVG animasyonu (JS yok): geyikler dörtnala koşar (bacaklar eklemlerden hareket eder), Baba el sallar,
// kızak sallanır, arkasında altın tozu izi kalır. "Hareketi azalt" ayarında Baba doğrudan yerinde durur.
// Yerine konan Baba, logo dosyasındaki kendi piksellerinden kesilir (logo iki katman: Baba'sız taban + Baba kesiti).

const SRC = "/img/logo-kis.webp";
const OUTLINE = [[150, 300], [165, 262], [205, 238], [255, 230], [288, 210], [300, 185], [316, 158], [345, 140], [395, 138], [434, 163], [452, 215], [462, 262], [492, 290], [492, 325], [472, 338], [440, 362], [448, 395], [425, 408], [300, 402], [245, 402], [240, 368], [215, 352], [158, 340]];
const pts = OUTLINE.map(([x, y]) => `${(640 + x / 3).toFixed(1)},${(120 + y / 3).toFixed(1)}`).join(" ");
const cx = OUTLINE.reduce((a, p) => a + p[0], 0) / OUTLINE.length, cy = OUTLINE.reduce((a, p) => a + p[1], 0) / OUTLINE.length;
const bigPts = OUTLINE.map(([x, y]) => { const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy) || 1; return `${(640 + (x + (dx / d) * 3.6) / 3).toFixed(1)},${(120 + (y + (dy / d) * 3.6) / 3).toFixed(1)}`; }).join(" ");

const Star = ({ x, y, s = 1, d = 0, once }: { x: number; y: number; s?: number; d?: number; once?: boolean }) => (
  <path className={once ? "nk-spark" : "nk-twinkle"} style={{ animationDelay: `${d}s`, transformOrigin: `${x}px ${y}px` }} transform={`translate(${x} ${y}) scale(${s})`} d="M0 -8 L2 -2 L8 0 L2 2 L0 8 L-2 2 L-8 0 L-2 -2Z" fill="#fde68a" stroke="#fff" strokeWidth="1" />
);

/** Bacak: kalça ve diz ayrı eklemlerdir; faz farkıyla dörtnala koşar. */
function Leg({ x, far, phase }: { x: number; far?: boolean; phase: number }) {
  const fur = far ? "#6b2a0f" : "#8a3d12", shin = far ? "#4a1d0a" : "#6b2a0f";
  return (
    <g className="dr-hip" style={{ transformOrigin: `${x}px 6px`, animationDelay: `${phase}s` }}>
      <path d={`M${x - 5} 4 L${x + 5} 4 L${x + 3} 28 L${x - 3} 28 Z`} fill={fur} />
      <g className="dr-knee" style={{ transformOrigin: `${x}px 28px`, animationDelay: `${phase}s` }}>
        <path d={`M${x - 3} 27 L${x + 3} 27 L${x + 2.2} 49 L${x - 2.2} 49 Z`} fill={shin} />
        <path d={`M${x - 3} 49 L${x + 2.8} 49 L${x + 4} 55 L${x - 3.6} 55 Z`} fill="#1c1917" />
      </g>
    </g>
  );
}

function Deer({ lead, phase }: { lead?: boolean; phase: number }) {
  return (
    <g className="dr-bob" style={{ animationDelay: `${phase}s` }}>
      <Leg x={-22} far phase={phase + 0.3} />
      <Leg x={20} far phase={phase + 0.18} />
      <g className="dr-tail"><path d="M-34 -10 C-42 -14 -44 -6 -38 -2 C-34 -4 -33 -8 -34 -10 Z" fill="#fff7ed" /></g>
      <path d="M-36 -4 C-38 -17 -25 -23 -8 -21 C6 -20 18 -23 29 -19 C40 -15 42 -2 35 7 C29 15 12 17 0 16 C-14 15 -32 15 -36 4 Z" fill="url(#nk-fur)" />
      <ellipse cx="2" cy="9" rx="24" ry="6.5" fill="#fde7c0" opacity=".6" />
      <path d="M26 -17 C34 -8 34 2 27 10" stroke="#b91c1c" strokeWidth="4" fill="none" strokeLinecap="round" />
      <circle className="dr-bell" cx="33" cy="-1" r="3.4" fill="#fbbf24" stroke="#b45309" strokeWidth=".8" style={{ transformOrigin: "33px -4px", animationDelay: `${phase}s` }} />
      <Leg x={-29} phase={phase} />
      <Leg x={26} phase={phase + 0.45} />
      <g className="dr-head" style={{ animationDelay: `${phase}s` }}>
        <path d="M16 -19 C27 -27 33 -40 38 -53 L53 -48 C51 -35 48 -17 41 -3 Z" fill="url(#nk-fur)" />
        <path d="M28 -22 C36 -18 42 -20 46 -26" stroke="#fde7c0" strokeWidth="5" opacity=".5" fill="none" strokeLinecap="round" />
        <path d="M39 -58 C40 -68 54 -70 63 -63 C71 -58 75 -52 77 -47 C78 -44 75 -42 71 -42 C63 -41 52 -42 46 -45 C40 -48 38 -53 39 -58 Z" fill="url(#nk-fur)" />
        <ellipse cx="70" cy="-46" rx="8" ry="4.8" fill="#fde7c0" transform="rotate(12 70 -46)" />
        <circle cx="75.5" cy="-47" r="3.8" fill={lead ? "#ef4444" : "#3b1d0e"} />
        {lead && <circle className="dr-glow" cx="75.5" cy="-47" r="10" fill="#ef4444" />}
        <circle cx="59" cy="-56" r="2.8" fill="#1c1917" /><circle cx="59.9" cy="-57" r="1" fill="#fff" />
        <path d="M54 -61 Q59 -64 63 -61" stroke="#6b2a0f" strokeWidth="1.3" fill="none" />
        <g className="dr-ear" style={{ transformOrigin: "46px -62px", animationDelay: `${phase}s` }}>
          <path d="M45 -63 C37 -68 33 -77 38 -80 C45 -78 50 -71 50 -64 Z" fill="#8a3d12" /><path d="M44 -65 C40 -69 38 -74 40 -76 C44 -74 47 -70 47 -65 Z" fill="#f9a8a8" opacity=".7" />
        </g>
        <path d="M58 -67 C58 -78 62 -90 56 -102 M60 -84 C66 -86 72 -86 76 -91 M58 -94 C52 -95 47 -99 46 -105" stroke="#78350f" strokeWidth="5" strokeLinecap="round" fill="none" />
        <path d="M58 -67 C58 -78 62 -90 56 -102 M60 -84 C66 -86 72 -86 76 -91 M58 -94 C52 -95 47 -99 46 -105" stroke="#d9ac6b" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M50 -66 C48 -76 50 -88 44 -98 M50 -83 C44 -85 39 -85 36 -89" stroke="#6b3a12" strokeWidth="4" strokeLinecap="round" fill="none" opacity=".85" />
        <path d="M50 -66 C48 -76 50 -88 44 -98 M50 -83 C44 -85 39 -85 36 -89" stroke="#c49458" strokeWidth="1.8" strokeLinecap="round" fill="none" opacity=".85" />
      </g>
    </g>
  );
}

/** Kızaktaki canlı Noel Baba (el sallar, "ho ho ho" der, püskülü sallanır). Yerel orijin = Baba'nın oturduğu nokta. */
function FlyingSanta() {
  return (
    <g transform="translate(748 222)">
      <path d="M-27 26 C-31 4 -23 -10 0 -12 C23 -10 31 4 27 26 Z" fill="url(#nk-coat)" />
      <rect x="-4.5" y="-10" width="9" height="36" rx="3" fill="#fff" />
      <rect x="-27" y="12" width="54" height="7" fill="#111827" /><rect x="-6" y="11" width="12" height="9" rx="1.5" fill="#fbbf24" stroke="#b45309" strokeWidth=".8" />
      <path d="M22 0 C34 4 42 10 48 6" stroke="#b91c1c" strokeWidth="10" strokeLinecap="round" fill="none" /><circle cx="50" cy="5" r="5.5" fill="#fff" />
      <g className="nk-wave" style={{ transformOrigin: "-22px 0px" }}>
        <path d="M-22 2 C-34 -2 -40 -12 -43 -24" stroke="#b91c1c" strokeWidth="10" strokeLinecap="round" fill="none" />
        <circle cx="-44" cy="-27" r="6" fill="#fff" stroke="#e5e7eb" strokeWidth=".8" />
        <path d="M-40 -16 L-48 -18" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </g>
      <circle cx="0" cy="-25" r="15" fill="#f6c3a5" />
      <circle cx="-8.5" cy="-21" r="3.6" fill="#f87171" opacity=".45" /><circle cx="8.5" cy="-21" r="3.6" fill="#f87171" opacity=".45" />
      <path d="M-15 -23 C-19 4 -7 15 0 15 C7 15 19 4 15 -23 C9 -15 -9 -15 -15 -23 Z" fill="#fff" stroke="#e5e7eb" strokeWidth=".8" />
      <ellipse className="nk-mouth" cx="0" cy="-12" rx="3" ry="2.2" fill="#7f1d1d" style={{ transformOrigin: "0px -12px" }} />
      <ellipse cx="-5.6" cy="-18.5" rx="6.2" ry="3.4" fill="#fff" transform="rotate(14 -5.6 -18.5)" /><ellipse cx="5.6" cy="-18.5" rx="6.2" ry="3.4" fill="#fff" transform="rotate(-14 5.6 -18.5)" />
      <circle cx="0" cy="-23" r="3.2" fill="#f4a6a0" />
      <ellipse cx="-5.5" cy="-28" rx="1.7" ry="2.1" fill="#1c1917" /><ellipse cx="5.5" cy="-28" rx="1.7" ry="2.1" fill="#1c1917" />
      <path d="M-9 -32 Q-5.5 -34.5 -2.5 -32.5 M9 -32 Q5.5 -34.5 2.5 -32.5" stroke="#fff" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M-15 -34 C-14 -53 6 -59 20 -46 C23 -43 25 -39 27 -34 Z" fill="url(#nk-coat)" />
      <rect x="-18" y="-39" width="36" height="9" rx="4.5" fill="#fff" stroke="#e5e7eb" strokeWidth=".8" />
      <g className="nk-pom" style={{ transformOrigin: "20px -46px" }}>
        <path d="M20 -46 C26 -44 30 -38 31 -30" stroke="#dc2626" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="31" cy="-28" r="5.5" fill="#fff" stroke="#e5e7eb" strokeWidth=".8" />
      </g>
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
        <linearGradient id="nk-fur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#b45f1c" /><stop offset="1" stopColor="#7c3410" /></linearGradient>
        <linearGradient id="nk-coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ef4444" /><stop offset="1" stopColor="#991b1b" /></linearGradient>
        <linearGradient id="nk-sled" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ef4444" /><stop offset="1" stopColor="#7f1d1d" /></linearGradient>
        <linearGradient id="nk-comet" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor="#fbbf24" stopOpacity=".6" /><stop offset="1" stopColor="#fbbf24" stopOpacity="0" /></linearGradient>
      </defs>

      {/* Taban: Noel Baba'sız logo */}
      <image href={SRC} width="900" height="300" mask="url(#nk-hole)" />

      {/* Kızak + geyikler + hediyeler */}
      <g className="nk-fly" aria-hidden="true">
        <path d="M664 264 L430 252 L430 290 Z" fill="url(#nk-comet)" />
        <Star x={640} y={248} s={0.8} d={0} /><Star x={598} y={270} s={0.6} d={0.25} /><Star x={560} y={246} s={0.9} d={0.1} /><Star x={522} y={278} s={0.7} d={0.35} /><Star x={488} y={258} s={0.55} d={0.18} /><Star x={455} y={274} s={0.6} d={0.4} />
        <g className="nk-sled">
          <path d="M654 313 L842 313 C862 313 870 298 862 288 M700 300 L698 313 M792 300 L794 313" stroke="#e5e7eb" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M650 313 C638 313 634 298 646 291" stroke="#e5e7eb" strokeWidth="5" strokeLinecap="round" fill="none" />
          <ellipse cx="689" cy="226" rx="19" ry="22" fill="#b45309" /><path d="M679 208 Q689 200 699 208" stroke="#78350f" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="704" y="222" width="20" height="19" rx="2" fill="#2563eb" /><path d="M714 222 V241 M704 231.5 H724" stroke="#fbbf24" strokeWidth="3" />
          <rect x="672" y="236" width="16" height="14" rx="2" fill="#16a34a" /><path d="M680 236 V250 M672 243 H688" stroke="#fde68a" strokeWidth="2.5" />
          <path d="M668 270 C664 250 676 240 692 240 L812 240 C832 240 842 252 838 268 C832 292 806 301 780 301 L706 301 C684 301 672 290 668 270 Z" fill="url(#nk-sled)" stroke="#fbbf24" strokeWidth="3" />
          <path d="M680 256 H826" stroke="#fbbf24" strokeWidth="2.5" opacity=".8" />
          <path d="M838 268 C852 262 858 250 852 238 M668 270 C656 262 652 248 658 237" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" fill="none" />
        </g>
        <path d="M852 252 L936 238 M946 236 L1036 229 M1046 227 L1136 221" stroke="#fbbf24" strokeWidth="2" fill="none" />
        <g transform="translate(915 242) scale(.8)"><Deer phase={0} /></g>
        <g transform="translate(1015 234) scale(.8)"><Deer phase={0.2} /></g>
        <g transform="translate(1115 226) scale(.8)"><Deer lead phase={0.4} /></g>
      </g>

      {/* Uçarken kızaktaki canlı Baba: takla atarak atlar */}
      <g className="nk-vsanta" aria-hidden="true"><FlyingSanta /></g>

      {/* Yerine konan Baba: logodaki kendi pikselleri (ardından hafifçe nefes alır) */}
      <g className="nk-santa">
        <g className="nk-idle" clipPath="url(#nk-santa-clip)"><image href={SRC} width="900" height="300" /></g>
      </g>

      {/* İniş: kar bulutu + parıltılar */}
      <g aria-hidden="true">
        <g className="nk-cloud" style={{ transformOrigin: "748px 262px" }}>
          {[[-44, 4, 12], [-20, -4, 16], [8, -6, 19], [36, 0, 15], [56, 6, 10]].map(([x, y, r], i) => <circle key={i} cx={748 + x} cy={262 + y} r={r} fill="#fff" stroke="#dbeafe" strokeWidth="1.5" />)}
        </g>
        <Star once x={690} y={176} s={1.3} d={5.3} /><Star once x={808} y={188} s={1.1} d={5.4} /><Star once x={700} y={268} s={0.9} d={5.35} /><Star once x={796} y={262} s={1} d={5.45} /><Star once x={748} y={160} s={1.2} d={5.38} />
      </g>
    </svg>
  );
}
