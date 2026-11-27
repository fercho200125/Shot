import { useEffect, useState } from 'react';
import { business } from '../config';
import { openStatus, type OpenStatus } from '../lib/hours';

/** Estado "Abierto/Cerrado" del local; se recalcula cada 30 s. */
export function useOpenStatus(): OpenStatus {
  const [status, setStatus] = useState(() => openStatus(business.openingHours));
  useEffect(() => {
    const tick = () =>
      setStatus((prev) => {
        const next = openStatus(business.openingHours);
        return next.open === prev.open && next.detail === prev.detail ? prev : next;
      });
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return status;
}
