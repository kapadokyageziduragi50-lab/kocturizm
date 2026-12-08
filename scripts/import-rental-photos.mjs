// Otobüs Kiralama / Uçak Bileti fotoğraflarını WebP'ye çevirir (yatay görseller). Kullanım: node scripts/import-rental-photos.mjs <otobüs> <çıktı-adı> [<uçak> <çıktı-adı>]
// Not: Next görsel önbelleği dosya adına bağlıdır; görseli değiştirirken yeni bir ad verin ve src/data/tour-images.ts'i güncelleyin.
import sharp from "sharp";
const a = process.argv.slice(2);
for (let i = 0; i + 1 < a.length; i += 2) {
  await sharp(a[i]).resize(1600).webp({ quality: 82 }).toFile(`public/img/photos/${a[i + 1]}.webp`);
  await sharp(a[i]).resize(900).webp({ quality: 80 }).toFile(`public/img/photos/grup-${a[i + 1]}.webp`);
}
console.log("tamam");
