import { describe, expect, it } from 'vitest';
import { formatClock, isOpenAt, minutesInZone, openStatus, type OpeningHours } from './hours';

// Mordida: todos los días de 6 p. m. a 12 a. m., hora de Ecuador (UTC-5, sin horario de verano).
const MORDIDA: OpeningHours = { timeZone: 'America/Guayaquil', opensAt: 18 * 60, closesAt: 24 * 60 };
const ecuador = (hhmm: string) => new Date(`2026-11-27T${hhmm}:00-05:00`);

describe('horario', () => {
  it('abre a las 6 p. m. y cierra a la medianoche', () => {
    expect(isOpenAt(MORDIDA, 17 * 60 + 59)).toBe(false);
    expect(isOpenAt(MORDIDA, 18 * 60)).toBe(true);
    expect(isOpenAt(MORDIDA, 23 * 60 + 59)).toBe(true);
    expect(isOpenAt(MORDIDA, 0)).toBe(false);
  });

  it('usa la hora de Ecuador aunque el visitante esté en otro huso', () => {
    // 01:30 UTC del día 28 = 20:30 del 27 en Ecuador
    expect(minutesInZone(new Date('2026-11-28T01:30:00Z'), 'America/Guayaquil')).toBe(20 * 60 + 30);
  });

  it('muestra el estado con su texto', () => {
    expect(openStatus(MORDIDA, ecuador('20:15'))).toEqual({ open: true, label: 'Abierto ahora', short: 'Abierto', detail: 'hasta las 12 a. m.' });
    expect(openStatus(MORDIDA, ecuador('15:00'))).toEqual({ open: false, label: 'Cerrado', short: 'Cerrado', detail: 'abrimos hoy a las 6 p. m.' });
    expect(openStatus(MORDIDA, ecuador('00:20')).open).toBe(false);
  });

  it('admite horarios que cruzan la medianoche', () => {
    const late: OpeningHours = { timeZone: 'America/Guayaquil', opensAt: 20 * 60, closesAt: 2 * 60 };
    expect(isOpenAt(late, 60)).toBe(true);
    expect(isOpenAt(late, 3 * 60)).toBe(false);
    expect(openStatus(late, ecuador('23:00')).open).toBe(true);
    expect(openStatus(late, ecuador('03:00')).detail).toBe('abrimos hoy a las 8 p. m.');
  });

  it('formatea la hora', () => {
    expect(formatClock(18 * 60)).toBe('6 p. m.');
    expect(formatClock(24 * 60)).toBe('12 a. m.');
    expect(formatClock(18 * 60 + 30)).toBe('6:30 p. m.');
    expect(formatClock(12 * 60)).toBe('12 p. m.');
  });
});
