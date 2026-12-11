/** Sitenin altındaki "Markalarımız" şeridi. logo: public altındaki gri logo (yoksa ad yazıyla gösterilir), width/height: dosya ölçüsü, href: tıklanınca gidilecek adres. */
export interface Brand { name: string; logo?: string; width?: number; height?: number; href?: string }

export const brands: Brand[] = [
  { name: "Gezgin Niğde", logo: "/img/markalar/gezgin-nigde-logo.webp", width: 276, height: 160 },
  { name: "Kayseri Gezi Durağı", logo: "/img/markalar/kayseri-gezi-duragi-logo.webp", width: 493, height: 160 },
  { name: "Nevşehir Gezi Durağı", logo: "/img/markalar/nevsehir-gezi-duragi-logo.webp", width: 495, height: 160 },
  { name: "Niğtur Travel", logo: "/img/markalar/nigtur-travel-logo.webp", width: 744, height: 160 },
];
