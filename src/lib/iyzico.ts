import Iyzipay from "iyzipay";
import type { ReservationRow } from "./db";
import { INSTALLMENT_COUNTS, type Currency } from "./pricing";
import { getCompany } from "./site-settings";

export const iyzicoConfigured = () => !!(process.env.IYZICO_API_KEY && process.env.IYZICO_SECRET_KEY);

function client() {
  return new Iyzipay({
    apiKey: process.env.IYZICO_API_KEY ?? "",
    secretKey: process.env.IYZICO_SECRET_KEY ?? "",
    uri: process.env.IYZICO_BASE_URL || "https://sandbox-api.iyzipay.com",
  });
}

const cur = (c: Currency) => ({ TRY: Iyzipay.CURRENCY.TRY, EUR: Iyzipay.CURRENCY.EUR, USD: Iyzipay.CURRENCY.USD })[c];
const money = (n: number) => n.toFixed(2); // iyzico "100.00" biçimini kabul eder

/** Callback'te karşılaştırma için: tutar kuruş hassasiyetinde eşit mi */
export const sameAmount = (a: string | number | undefined, b: number) => Math.abs(Number(a) - b) < 0.005;

export interface CheckoutInit { token: string; checkoutFormContent: string; paymentPageUrl?: string }

export function initCheckout(r: ReservationRow, o: { callbackUrl: string; ip: string; idNo: string; idType: "tc" | "pasaport" }): Promise<CheckoutInit> {
  const [first, ...rest] = r.name.trim().split(/\s+/);
  const surname = rest.join(" ") || first;
  const phone = r.phone.startsWith("90") ? `+${r.phone}` : r.phone;
  const address = { contactName: r.name, city: "Nigde", country: "Turkey", address: getCompany().adres || "Turkiye" };
  const request = {
    locale: Iyzipay.LOCALE.TR,
    conversationId: r.code,
    price: money(r.total),
    paidPrice: money(r.total),
    currency: cur(r.currency),
    basketId: r.code,
    paymentGroup: Iyzipay.PAYMENT_GROUP.PRODUCT,
    callbackUrl: o.callbackUrl,
    // Taksit yalnızca TL işlemlerde anlamlıdır
    enabledInstallments: r.currency === "TRY" ? [...INSTALLMENT_COUNTS] : [1],
    buyer: {
      id: `R${r.id}`, name: first, surname, gsmNumber: phone, email: r.email || getCompany().eposta, // iyzico e-posta ister
      identityNumber: o.idType === "tc" ? o.idNo : "11111111111",
      registrationAddress: address.address, ip: o.ip, city: address.city, country: address.country,
    },
    shippingAddress: address,
    billingAddress: address,
    basketItems: [{ id: r.tour_slug.slice(0, 60), name: r.tour_title.slice(0, 120), category1: "Paket Tur", itemType: Iyzipay.BASKET_ITEM_TYPE.VIRTUAL, price: money(r.total) }],
  };
  return new Promise((resolve, reject) => {
    client().checkoutFormInitialize.create(request as never, ((err: unknown, res: Record<string, string>) => {
      if (err) return reject(new Error(typeof err === "object" ? JSON.stringify(err).slice(0, 200) : String(err)));
      if (res.status !== "success") return reject(new Error(res.errorMessage || "iyzico formu başlatılamadı"));
      resolve({ token: res.token, checkoutFormContent: res.checkoutFormContent, paymentPageUrl: res.paymentPageUrl });
    }) as never);
  });
}

export interface CheckoutResult { status?: string; paymentStatus?: string; paymentId?: string; paidPrice?: string | number; currency?: string; basketId?: string; installment?: number | string; errorMessage?: string; token?: string; /** 1 onaylı, 0 incelemede, -1 red */ fraudStatus?: number | string }

export function retrieveCheckout(token: string, conversationId: string): Promise<CheckoutResult> {
  return new Promise((resolve, reject) => {
    client().checkoutForm.retrieve({ locale: Iyzipay.LOCALE.TR, conversationId, token }, ((err: unknown, res: CheckoutResult) => {
      if (err) return reject(new Error(typeof err === "object" ? JSON.stringify(err).slice(0, 200) : String(err)));
      resolve(res);
    }) as never);
  });
}
