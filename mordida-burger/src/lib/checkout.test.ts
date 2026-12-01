import { describe, expect, it } from 'vitest';
import { cashSuggestions, deliveryReady, emptyCheckout, parseMoney, paymentReady } from './checkout';

describe('entrega y pago', () => {
  it('sugiere dos montos redondos mayores que el total', () => {
    expect(cashSuggestions(1300)).toEqual([1500, 2000]);
    expect(cashSuggestions(650)).toEqual([1000, 2000]);
    expect(cashSuggestions(2000)).toEqual([5000, 10000]);
    expect(cashSuggestions(12000)).toEqual([15000, 20000]);
  });

  it('lee montos escritos por el cliente', () => {
    expect(parseMoney('25')).toBe(2500);
    expect(parseMoney('$25,50')).toBe(2550);
    expect(parseMoney(' 7.5 ')).toBe(750);
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('veinte')).toBeNull();
  });

  it('basta con elegir retiro o domicilio para seguir', () => {
    expect(deliveryReady(emptyCheckout)).toBe(false);
    expect(deliveryReady({ ...emptyCheckout, delivery: 'pickup' })).toBe(true);
    expect(deliveryReady({ ...emptyCheckout, delivery: 'delivery' })).toBe(true);
  });

  it('en efectivo no acepta un monto menor que el total', () => {
    const cash = { ...emptyCheckout, payment: 'cash' as const };
    expect(paymentReady(emptyCheckout, 1300)).toBe(false);
    expect(paymentReady({ ...emptyCheckout, payment: 'transfer' }, 1300)).toBe(true);
    expect(paymentReady(cash, 1300)).toBe(true);
    expect(paymentReady({ ...cash, cashChoice: 'other', cashOther: '10' }, 1300)).toBe(false);
    expect(paymentReady({ ...cash, cashChoice: 'other', cashOther: '13' }, 1300)).toBe(true);
  });
});
