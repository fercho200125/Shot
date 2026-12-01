/** Datos de entrega y pago que el cliente elige antes de enviar el pedido. Montos en centavos. */

export type DeliveryMethod = 'pickup' | 'delivery';
export type PaymentMethod = 'transfer' | 'cash';
/** Con cuánto paga en efectivo a domicilio: monto exacto, uno de los billetes sugeridos (centavos) u otro monto. */
export type CashChoice = 'exact' | 'other' | number;

export interface Checkout {
  /** A domicilio no pide dirección: el cliente manda su ubicación por WhatsApp. */
  delivery: DeliveryMethod | null;
  payment: PaymentMethod | null;
  cashChoice: CashChoice | null;
  /** Texto escrito en "Otro", p. ej. "25" o "25,50". */
  cashOther: string;
}

export const emptyCheckout: Checkout = {
  delivery: null,
  payment: null,
  cashChoice: null,
  cashOther: '',
};

/** "25", "25.5" o "25,50" → centavos. Vacío o inválido → null. */
export function parseMoney(text: string): number | null {
  const clean = text.trim().replace(/^\$/, '').replace(',', '.');
  if (!/^\d{1,4}(\.\d{1,2})?$/.test(clean)) return null;
  return Math.round(Number(clean) * 100);
}

/** Dos montos redondos mayores que el total para pagar en efectivo ($13.00 → $15 y $20). */
export function cashSuggestions(total: number): number[] {
  const rounded = [500, 1000, 2000, 5000, 10000].map((step) => Math.ceil(total / step) * step);
  return [...new Set(rounded)]
    .filter((amount) => amount > total)
    .sort((a, b) => a - b)
    .slice(0, 2);
}

/** Monto con el que paga en efectivo: 'exact', centavos, o null si no lo indicó (o no es válido). */
export function cashAmount(c: Checkout): 'exact' | number | null {
  if (c.cashChoice === 'other') return parseMoney(c.cashOther);
  return c.cashChoice;
}

/** El monto escrito en "Otro" no alcanza para el total. */
export function cashTooLow(c: Checkout, total: number): boolean {
  const amount = cashAmount(c);
  return typeof amount === 'number' && amount < total;
}

/** Paso 1 listo: eligió retiro o domicilio. */
export function deliveryReady(c: Checkout): boolean {
  return c.delivery !== null;
}

/** Paso 2 listo: eligió cómo pagar y, si escribió un monto en efectivo, alcanza para el total. */
export function paymentReady(c: Checkout, total: number): boolean {
  if (c.payment === 'transfer') return true;
  if (c.payment === 'cash') return !cashTooLow(c, total);
  return false;
}
