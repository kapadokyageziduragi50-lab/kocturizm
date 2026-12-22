export const company = {
  agencyName: "Nigkoc Turizm",
  legalName: "Nigkoc Turizm Seyahat Acentası Ltd. Şti.",
  tursabBelgeNo: "9956 NİĞTUR TRAVEL",
  tursabGrup: "A",
  telefon: "0546 256 74 84", // 7/24 müşteri destek (arama) hattı
  whatsapp: "0535 844 48 51",
  kiralamaTelefon: "0546 256 74 84", // otobüs kiralama iletişim hattı
  eposta: "nigkoc@hotmail.com",
  adres: "Aşağı Kayabaşı Mah. Dr. Sami Yağız Cad. Kültür Plaza No: 42/6, Niğde Merkez / Niğde",
} as const;

export const whatsappUrl = `https://wa.me/90${company.whatsapp.replace(/\D/g, "").replace(/^0/, "")}`;

export const branches = [
  { city: "Niğde", name: "Merkez Ofis", address: company.adres, phone: company.telefon },
];
