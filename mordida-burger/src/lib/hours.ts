/** Horario de atención diario, en minutos desde la medianoche del huso horario del local. */
export interface OpeningHours {
  /** Huso horario IANA del local, ej. "America/Guayaquil". */
  timeZone: string;
  /** Apertura en minutos desde las 00:00 (18:00 → 1080). */
  opensAt: number;
  /** Cierre en minutos desde las 00:00; 1440 = medianoche. Si es menor que la apertura, cruza la medianoche. */
  closesAt: number;
}

export interface OpenStatus {
  open: boolean;
  /** "Abierto ahora" o "Cerrado". */
  label: string;
  /** "Abierto" o "Cerrado": versión corta para el letrero de neón del celular. */
  short: string;
  /** "hasta las 12 a. m." o "abrimos hoy a las 6 p. m." */
  detail: string;
}

/** Minutos desde la medianoche en el huso horario indicado. */
export function minutesInZone(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(date);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value ?? 0);
  return get('hour') * 60 + get('minute');
}

export function isOpenAt(hours: OpeningHours, minutes: number): boolean {
  const { opensAt, closesAt } = hours;
  return opensAt < closesAt ? minutes >= opensAt && minutes < closesAt : minutes >= opensAt || minutes < closesAt;
}

/** "6 p. m.", "6:30 p. m.", "12 a. m." */
export function formatClock(minutes: number): string {
  const m = ((minutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(m / 60);
  const min = m % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}${min ? `:${String(min).padStart(2, '0')}` : ''} ${h24 < 12 ? 'a. m.' : 'p. m.'}`;
}

export function openStatus(hours: OpeningHours, date: Date = new Date()): OpenStatus {
  const now = minutesInZone(date, hours.timeZone);
  if (isOpenAt(hours, now)) {
    return { open: true, label: 'Abierto ahora', short: 'Abierto', detail: `hasta las ${formatClock(hours.closesAt)}` };
  }
  const day = now < hours.opensAt ? 'hoy' : 'mañana';
  return { open: false, label: 'Cerrado', short: 'Cerrado', detail: `abrimos ${day} a las ${formatClock(hours.opensAt)}` };
}
