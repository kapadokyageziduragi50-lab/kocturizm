/** Sitenin altındaki "Markalarımız" şeridi. logo: public altındaki yol (yoksa ad yazıyla gösterilir), href: tıklanınca gidilecek adres. */
export interface Brand { name: string; logo?: string; href?: string }

export const brands: Brand[] = [];
