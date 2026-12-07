// src/components/AlsoAccepted.js
//
// Sous la réponse révélée : les autres morceaux qui reprennent le même titre
// et qui étaient acceptés aussi (voir acceptedAnswers dans les questions),
// pour qu'un joueur qui a marqué avec l'un d'eux comprenne pourquoi.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatAcceptedAnswer } from '../lib/trackTitle';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

/**
 * Props :
 *  - answers : question.acceptedAnswers (rien n'est affiché si vide)
 *  - color : couleur des textes
 */
export function AlsoAccepted({ answers, color }) {
  const t = useT();
  if (!answers?.length) return null;
  return (
    <View style={styles.wrapper}>
      <Text style={[styles.label, { color }]}>{t('correction.alsoAccepted')}</Text>
      {answers.map((answer) => (
        <Text
          key={`${answer.artist}-${answer.song}`}
          style={[styles.track, { color }]}
          numberOfLines={2}
        >
          {formatAcceptedAnswer(answer)}
        </Text>
      ))}
    </View>
  );
}

export default AlsoAccepted;

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 14,
  },
  label: {
    ...theme.typography.bodySmCondensed,
    textTransform: 'uppercase',
    letterSpacing: 1,
    opacity: 0.8,
    marginBottom: 2,
  },
  track: {
    ...theme.typography.bodyMd,
  },
});
