// src/lib/useUrgentShake.js
//
// Fin du temps imparti : sur les dernières secondes, l'écran tremble très
// légèrement à chaque seconde (et un peu plus fort sur la toute dernière).

import { useEffect, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { USE_NATIVE_DRIVER } from './motion';

export const URGENT_MS = 5000;

/** Seconde restante affichée, si on est dans les dernières secondes. */
export function getUrgentSecond(countdown) {
  const { started, remainingMs, isOver } = countdown;
  if (!started || isOver || remainingMs > URGENT_MS) return null;
  return Math.ceil(remainingMs / 1000);
}

/**
 * - countdown : retour de useCountdown
 * Retourne un style { transform } à appliquer à la vue qui tremble.
 */
export function useUrgentShake(countdown) {
  const shake = useRef(new Animated.Value(0)).current;
  const second = getUrgentSecond(countdown);

  useEffect(() => {
    if (second == null) return undefined;
    const amplitude = second <= 1 ? 4 : 2.5;
    const step = (toValue) =>
      Animated.timing(shake, {
        toValue: toValue * amplitude,
        duration: 45,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      });
    const anim = Animated.sequence([step(1), step(-1), step(0.6), step(-0.4), step(0)]);
    anim.start();
    return () => anim.stop();
  }, [second, shake]);

  return { transform: [{ translateX: shake }] };
}
