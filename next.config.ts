import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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

