import { describe, expect, it } from 'vitest';
import { cartReducer, cartTotals, resolveLines } from './cart';
import { emptyCheckout } from './checkout';
import { buildOrderMessage, formatWhatsappNumber, isValidWhatsappNumber, whatsappUrl } from './order';

describe('pedido por WhatsApp', () => {
  const lines = resolveLines(
    cartReducer(cartReducer([], { type: 'add', productId: 'meat', quantity: 2, note: 'sin cebolla' }), {
      type: 'add',
      productId: 'coca-cola-1l',
    }),
  );
  const totals = cartTotals(lines);

  it('genera un resumen legible con cantidades, notas y total', () => {
    const msg = buildOrderMessage(lines, totals, { name: 'Ana', comments: '' });
    expect(msg).toContain('• 2 × Meat — $10.00');
    expect(msg).toContain('($5.00 c/u)');
    expect(msg).toContain('Nota: sin cebolla');
    expect(msg).toContain('• 1 × Coca-Cola 1 litro — $1.50');
    expect(msg).toContain('Total: $11.50');
    expect(msg).not.toContain('Subtotal');
    expect(msg).toContain('Nombre: Ana');
    expect(msg).not.toContain('Comentarios');
    expect(msg).not.toContain('Entrega:');
    expect(msg).not.toContain('Pago:');
  });

  it('incluye retiro en el local y pago por transferencia', () => {
    const checkout = { ...emptyCheckout, delivery: 'pickup' as const, payment: 'transfer' as const };
    const msg = buildOrderMessage(lines, totals, { name: '', comments: '', checkout });
    expect(msg).toContain('Total: $11.50\n\nEntrega: retiro en el local\nPago: transferencia a Banco Pichincha (envío la captura del comprobante).');
  });

  it('incluye dirección, ubicación y el cambio para pagar en efectivo a domicilio', () => {
    const checkout = {
      ...emptyCheckout,
      delivery: 'delivery' as const,
      address: '  Casa esquinera, portón negro ',
      location: { lat: -0.9677, lng: -80.7089 },
      payment: 'cash' as const,
      cashChoice: 2000,
    };
    const msg = buildOrderMessage(lines, totals, { name: '', comments: '', checkout });
    expect(msg).toContain('Entrega: a domicilio\nDirección: Casa esquinera, portón negro');
    expect(msg).toContain('Ubicación: https://www.google.com/maps/search/?api=1&query=-0.967700,-80.708900');
    expect(msg).toContain('Pago: efectivo al recibir. Pago con $20.00 (cambio: $8.50).');
  });

  it('indica efectivo exacto, al retirar o sin monto', () => {
    const base = { ...emptyCheckout, payment: 'cash' as const };
    const msg = (c: typeof base) => buildOrderMessage(lines, totals, { name: '', comments: '', checkout: c });
    expect(msg({ ...base, delivery: 'delivery', address: 'x', cashChoice: 'exact' })).toContain('Pago: efectivo al recibir, con el monto exacto.');
    expect(msg({ ...base, delivery: 'delivery', address: 'x' })).toContain('Pago: efectivo al recibir.');
    expect(msg({ ...base, delivery: 'pickup', cashChoice: 2000 })).toContain('Pago: efectivo al retirar.');
  });

  it('solo genera enlace con un número válido', () => {
    expect(isValidWhatsappNumber('')).toBe(false);
    expect(whatsappUrl('', 'hola')).toBeNull();
    expect(whatsappUrl('593900000000', 'hola & adiós')).toBe('https://wa.me/593900000000?text=hola%20%26%20adi%C3%B3s');
  });

  it('formatea el número para mostrarlo', () => {
    expect(formatWhatsappNumber('593984833313')).toBe('+593 98 483 3313');
    expect(formatWhatsappNumber('5215512345678')).toBe('+5215512345678');
  });
});
