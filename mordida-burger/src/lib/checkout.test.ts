import { describe, expect, it } from 'vitest';
import { cashSuggestions, deliveryReady, emptyCheckout, mapsUrl, parseMoney, paymentReady } from './checkout';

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

  it('arma el enlace de Google Maps', () => {
    expect(mapsUrl({ lat: -0.9677, lng: -80.7089 })).toBe(
      'https://www.google.com/maps/search/?api=1&query=-0.967700,-80.708900',
    );
  });

  it('a domicilio pide ubicación o dirección', () => {
    const c = { ...emptyCheckout, delivery: 'delivery' as const };
    expect(deliveryReady(emptyCheckout)).toBe(false);
    expect(deliveryReady({ ...emptyCheckout, delivery: 'pickup' })).toBe(true);
    expect(deliveryReady(c)).toBe(false);
    expect(deliveryReady({ ...c, address: '   ' })).toBe(false);
    expect(deliveryReady({ ...c, address: 'Casa esquinera' })).toBe(true);
    expect(deliveryReady({ ...c, location: { lat: 0, lng: 0 } })).toBe(true);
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
