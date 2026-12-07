// src/components/RevealCountdown.js
//
// Pendant l'audio de correction : "Answer in 7s". Chez l'hôte, le compte à
// rebours s'affiche sur le bouton "Next question" désactivé (voir
// CorrectionNav) ; les autres joueurs en ligne le voient en texte. La ligne
// garde sa hauteur quand elle est vide, pour que rien ne saute.

import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useCountdown } from '../lib/useCountdown';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

/** Moment (secondes dans l'audio de correction) où la réponse est révélée. */
export function getRevealAt(question, duration) {
  const step = (question.correctionSteps ?? []).find((s) => s.reveal);
  if (step) return step.at;
  return duration > 0 ? duration : null;
}

/**
 * Instant (horloge locale, ms) où la lecture en cours a démarré, ou null
 * hors lecture. Les extraits se lisent toujours depuis le début.
 */
export function usePlayStartTime(isPlaying) {
  const [startedAt, setStartedAt] = useState(null);
  const wasPlaying = useRef(false);
  useEffect(() => {
    if (isPlaying && !wasPlaying.current) setStartedAt(Date.now());
    if (!isPlaying && wasPlaying.current) setStartedAt(null);
    wasPlaying.current = isPlaying;
  }, [isPlaying]);
  return isPlaying ? startedAt : null;
}

/**
 * Secondes restantes avant la révélation (arrondies au supérieur), ou null
 * si aucun compte à rebours n'est en cours (pas de lecture, déjà révélé…).
 */
export function useRevealSeconds({ startedAt, revealAt, revealed }) {
  const endsAt =
    !revealed && startedAt != null && revealAt != null
      ? startedAt + revealAt * 1000
      : null;
  const { started, remainingMs, isOver } = useCountdown(endsAt);
  if (!started || isOver) return null;
  return Math.ceil(remainingMs / 1000);
}

/**
 * Props :
 *  - startedAt : début de la lecture (horloge locale, ms), ou null
 *  - revealAt : secondes, ou null
 *  - revealed : réponse déjà révélée → rien à afficher
 *  - color
 */
export function RevealCountdown({ startedAt, revealAt, revealed, color }) {
  const t = useT();
  const seconds = useRevealSeconds({ startedAt, revealAt, revealed });
  const visible = seconds != null;

  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      {visible && (
        <>
          <Ionicons name="eye" size={18} color={color} />
          <Text style={[styles.text, { color }]}>
            {t('correction.answerInPrefix')}{' '}
            <Text style={styles.seconds}>{t('correction.secondsShort', { seconds })}</Text>
          </Text>
        </>
      )}
    </View>
  );
}

export default RevealCountdown;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 22,
  },
  text: {
    ...theme.typography.bodyMd,
  },
  seconds: {
    fontFamily: 'Poppins-SemiBold',
    fontVariant: ['tabular-nums'],
  },
});
