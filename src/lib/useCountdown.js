// src/lib/useCountdown.js
//
// Compte à rebours jusqu'à un instant donné (limite de temps des questions).

import { useEffect, useState } from 'react';

/**
 * - endsAt : instant de fin (ms), ou null tant que le compte à rebours
 *   n'a pas démarré
 * - offset : écart entre l'horloge de cet appareil et celle de référence
 *   (en ligne : horloge du serveur, voir useServerTimeOffset)
 * Retourne { started, remainingMs, isOver }.
 */
export function useCountdown(endsAt, offset = 0) {
  const [now, setNow] = useState(() => Date.now() + offset);

  useEffect(() => {
    if (endsAt == null) return undefined;
    let timer = null;
    const tick = () => {
      const current = Date.now() + offset;
      setNow(current);
      if (current >= endsAt && timer) clearInterval(timer);
    };
    tick();
    timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [endsAt, offset]);

  if (endsAt == null) {
    return { started: false, remainingMs: null, isOver: false };
  }
  const remainingMs = Math.max(0, endsAt - now);
  return { started: true, remainingMs, isOver: remainingMs <= 0 };
}
