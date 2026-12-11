/** Sitenin altındaki "Markalarımız" şeridi. logo: public altındaki gri logo (yoksa ad yazıyla gösterilir), width/height: dosya ölçüsü, href: tıklanınca gidilecek adres. */
export interface Brand { name: string; logo?: string; width?: number; height?: number; href?: string }

export const brands: Brand[] = [
  { name: "Niğtur Travel", logo: "/img/markalar/nigtur-travel-gri.webp", width: 744, height: 160 },
  { name: "Nevşehir Gezi Durağı", logo: "/img/markalar/nevsehir-gezi-duragi.webp", width: 495, height: 160 },
  { name: "Kayseri Gezi Durağı", logo: "/img/markalar/kayseri-gezi-duragi.webp", width: 493, height: 160 },
];
