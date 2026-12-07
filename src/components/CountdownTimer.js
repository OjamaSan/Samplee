// src/components/CountdownTimer.js
//
// Pastille de compte à rebours affichée à côté de la question.
//  - pas encore démarré : durée totale (le décompte part avec l'extrait)
//  - en cours : temps restant, en rouge sur les 5 dernières secondes
//  - terminé : "Time's up!"

import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { getUrgentSecond } from '../lib/useUrgentShake';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

function formatSeconds(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Props :
 *  - timeLimit : durée totale (secondes)
 *  - countdown : retour de useCountdown
 *  - palette : palette du stage
 */
export function CountdownTimer({ timeLimit, countdown, palette, style }) {
  const t = useT();
  const { started, remainingMs, isOver } = countdown;
  const urgentSecond = getUrgentSecond(countdown);
  const urgent = urgentSecond != null;

  // Dernières secondes : la pastille "bat" à chaque seconde
  const beat = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (urgentSecond == null) return undefined;
    beat.setValue(1.18);
    const anim = Animated.spring(beat, {
      toValue: 1,
      friction: 4,
      tension: 180,
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [urgentSecond, beat]);

  const label = isOver
    ? t('countdown.timeUp')
    : formatSeconds(started ? Math.ceil(remainingMs / 1000) : timeLimit);

  const backgroundColor = isOver || urgent ? theme.colors.rouge[500] : palette[100];
  const color = isOver || urgent ? theme.colors.rouge[100] : palette[700];
  const borderColor = isOver || urgent ? theme.colors.rouge[100] : palette[700];

  return (
    <Animated.View
      style={[
        styles.pill,
        { backgroundColor, borderColor, transform: [{ scale: beat }] },
        style,
      ]}
      accessibilityRole="timer"
      accessibilityLabel={
        isOver
          ? t('countdown.timeUpA11y')
          : started
            ? t('countdown.secondsLeft', { count: Math.ceil(remainingMs / 1000) })
            : t('countdown.secondsToAnswer', { count: timeLimit })
      }
    >
      <Ionicons name={isOver ? 'alarm' : 'timer-outline'} size={20} color={color} />
      <Text style={[styles.text, { color }]}>{label}</Text>
    </Animated.View>
  );
}

export default CountdownTimer;

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: 999,
    borderWidth: 2,
    paddingHorizontal: 12,
    paddingVertical: 4,
    alignSelf: 'flex-start',
  },
  text: {
    ...theme.typography.headingSm,
    // Chiffres de même largeur : le texte ne "danse" pas à chaque seconde
    fontVariant: ['tabular-nums'],
  },
});
