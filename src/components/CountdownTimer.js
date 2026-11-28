// src/components/CountdownTimer.js
//
// Pastille de compte à rebours affichée à côté de la question.
//  - pas encore démarré : durée totale (le décompte part avec l'extrait)
//  - en cours : temps restant, en rouge sur les 5 dernières secondes
//  - terminé : "Time's up!"

import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

const URGENT_MS = 5000;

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
  const { started, remainingMs, isOver } = countdown;
  const urgent = started && !isOver && remainingMs <= URGENT_MS;

  const label = isOver
    ? "Time's up!"
    : formatSeconds(started ? Math.ceil(remainingMs / 1000) : timeLimit);

  const backgroundColor = isOver || urgent ? theme.colors.rouge[500] : palette[100];
  const color = isOver || urgent ? theme.colors.rouge[100] : palette[700];
  const borderColor = isOver || urgent ? theme.colors.rouge[100] : palette[700];

  return (
    <View
      style={[styles.pill, { backgroundColor, borderColor }, style]}
      accessibilityRole="timer"
      accessibilityLabel={
        isOver
          ? "Time's up"
          : `${started ? Math.ceil(remainingMs / 1000) : timeLimit} seconds ${
              started ? 'left' : 'to answer'
            }`
      }
    >
      <Ionicons name={isOver ? 'alarm' : 'timer-outline'} size={20} color={color} />
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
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
