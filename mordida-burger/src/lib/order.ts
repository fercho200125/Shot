import { business } from '../config';
import type { CartTotals, ResolvedLine } from './cart';
import { cashAmount, mapsUrl, type Checkout } from './checkout';
import { formatPrice } from './money';

export interface OrderDetails {
  name: string;
  comments: string;
  /** Entrega y pago elegidos en los pasos del pedido. */
  checkout?: Checkout;
}

/** Líneas de entrega y pago del mensaje. */
export function checkoutLines(c: Checkout, total: number): string[] {
  const out: string[] = [];
  if (c.delivery === 'pickup') out.push('Entrega: retiro en el local');
  if (c.delivery === 'delivery') {
    out.push('Entrega: a domicilio');
    const address = c.address.trim();
    if (address) out.push(`Dirección: ${address}`);
    if (c.location) out.push(`Ubicación: ${mapsUrl(c.location)}`);
  }
  if (c.payment === 'transfer' && business.transfer) {
    out.push(`Pago: transferencia a ${business.transfer.bank} (envío la captura del comprobante).`);
  }
  if (c.payment === 'cash') {
    if (c.delivery === 'pickup') {
      out.push('Pago: efectivo al retirar.');
    } else {
      const amount = cashAmount(c);
      if (amount === 'exact' || amount === total) out.push('Pago: efectivo al recibir, con el monto exacto.');
      else if (typeof amount === 'number' && amount > total)
        out.push(`Pago: efectivo al recibir. Pago con ${formatPrice(amount)} (cambio: ${formatPrice(amount - total)}).`);
      else out.push('Pago: efectivo al recibir.');
    }
  }
  return out;
}

/** Texto legible del pedido para enviar por WhatsApp o copiar. */
export function buildOrderMessage(lines: ResolvedLine[], totals: CartTotals, details: OrderDetails): string {
  const out: string[] = [`¡Hola, ${business.name}! Quiero hacer este pedido:`, ''];
  for (const line of lines) {
    out.push(`• ${line.quantity} × ${line.product.name} — ${formatPrice(line.total)}`);
    if (line.quantity > 1) out.push(`   (${formatPrice(line.unitPrice)} c/u)`);
    for (const extra of line.extras) out.push(`   + ${extra.name} (${formatPrice(extra.price)})`);
    if (line.note) out.push(`   Nota: ${line.note}`);
  }
  out.push('', `Subtotal: ${formatPrice(totals.subtotal)}`, `Total: ${formatPrice(totals.total)}`);
  const extra = details.checkout ? checkoutLines(details.checkout, totals.total) : [];
  if (extra.length) out.push('', ...extra);
  const name = details.name.trim();
  const comments = details.comments.trim();
  if (name || comments) out.push('');
  if (name) out.push(`Nombre: ${name}`);
  if (comments) out.push(`Comentarios: ${comments}`);
  out.push('', 'Quedo pendiente de su confirmación.');
  return out.join('\n');
}

/** Número E.164 sin "+": entre 8 y 15 dígitos. */
export function isValidWhatsappNumber(number: string): boolean {
  return /^\d{8,15}$/.test(number);
}

/** "+593 98 483 3313" para celulares de Ecuador; "+<dígitos>" en otros casos. */
export function formatWhatsappNumber(number: string): string {
  const ec = /^593(\d{2})(\d{3})(\d{4})$/.exec(number);
  return ec ? `+593 ${ec[1]} ${ec[2]} ${ec[3]}` : `+${number}`;
}

export function whatsappUrl(number: string, message: string): string | null {
  if (!isValidWhatsappNumber(number)) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
