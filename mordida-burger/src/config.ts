import type { OpeningHours } from './lib/hours';

/**
 * Datos del negocio. Los campos en `null` se muestran como "Por confirmar".
 * Completa solo con información confirmada por Mordida Burger.
 */
export interface BusinessConfig {
  name: string;
  /** Número de WhatsApp con código de país, solo dígitos (ej. 593…). Vacío = envío desactivado. */
  whatsappNumber: string;
  address: string | null;
  hours: string | null;
  /** Horario que usa la web para mostrar "Abierto/Cerrado" (solo informativo: se puede pedir a cualquier hora). */
  openingHours: OpeningHours;
  /** `handle` es el usuario que se muestra en Contacto (ej. @mordida_burgersec). */
  social: { label: string; handle?: string; url: string }[];
  /** Cuenta para pagar por transferencia; se muestra al revisar el pedido. `null` = sin transferencia. */
  transfer: {
    bank: string;
    accountType: string;
    number: string;
    holder: string;
    idNumber: string;
    /** Logo del banco en `public/`; sin logo se muestran las iniciales del banco. */
    logo?: string;
  } | null;
  /** Crédito de quien creó el sitio, al final del pie de página. */
  credit: { label: string; name: string; logo: string; url: string };
}

const envNumber = (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '';

export const business: BusinessConfig = {
  name: 'Mordida Burger',
  // VITE_WHATSAPP_NUMBER permite cambiarlo en el build sin tocar el código.
  whatsappNumber: (envNumber || '593984833313').replace(/\D/g, ''),
  address: 'Avenida J15 entre calles 294 y 295, barrio Jocay, Manta',
  hours: 'Todos los días, de 6:00 p. m. a 12:00 a. m.',
  openingHours: { timeZone: 'America/Guayaquil', opensAt: 18 * 60, closesAt: 24 * 60 },
  social: [{ label: 'Instagram', handle: '@mordida_burgersec', url: 'https://www.instagram.com/mordida_burgersec' }],
  transfer: {
    bank: 'Banco Pichincha',
    accountType: 'Cuenta de ahorros',
    number: '2209364454',
    holder: 'Cañarte Parrales Orley',
    idNumber: '1317879094',
    logo: 'img/brand/pichincha-logo.webp',
  },
  credit: {
    label: 'Sitio creado por',
    name: 'Fex Estudio',
    logo: 'img/brand/fex-logo.webp',
    url: 'https://www.instagram.com/fex.estudio',
  },
};
