import type { NextConfig } from "next";

const dev = process.env.NODE_ENV !== "production";
// Ödeme formu (iyzico) ve Analytics dışarıdan yüklenir. Next.js satır içi betik kullandığı için script-src'de 'unsafe-inline' gerekir.
const iyzico = "https://*.iyzipay.com https://*.iyzico.com";
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""} ${iyzico} https://www.googletagmanager.com`,
  `style-src 'self' 'unsafe-inline' ${iyzico} https://fonts.googleapis.com`,
  "img-src 'self' data: blob: https:",
  `font-src 'self' data: ${iyzico} https://fonts.gstatic.com`,
  "media-src 'self'",
  "worker-src 'self' blob:",
  `connect-src 'self'${dev ? " ws: wss:" : ""} ${iyzico} https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com`,
  // 3D Secure banka sayfaları (her banka ayrı alan adı) ve tur sayfasındaki harita çerçevede açılır
  "frame-src 'self' https:",
  "form-action 'self' https:",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Tarayıcılar bu başlığı yalnızca HTTPS üzerinden dikkate alır
  ...(dev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  // Geliştirme sunucusu tünel (cloudflared) üzerinden paylaşılırken sayfa betiklerinin yüklenebilmesi için
  allowedDevOrigins: ["*.trycloudflare.com", "192.168.*.*"],
  // iyzipay, çalışma anında dinamik require kullanır; paketlenmeden Node'dan yüklenmelidir
  serverExternalPackages: ["iyzipay", "sharp"],
  // Yönetimden tur fotoğrafı yükleme (8 MB'a kadar, birkaç dosya)
  experimental: { serverActions: { bodySizeLimit: "40mb" } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

