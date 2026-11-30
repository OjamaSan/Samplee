// src/components/QuestionPrompt.js
//
// Intitulé de la question ("What song uses this sample ?") et, si la partie
// a une limite de temps, le compte à rebours à sa droite.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';
import { CountdownTimer } from './CountdownTimer';

/**
 * Props :
 *  - stageTheme : voir getStageTheme
 *  - timeLimit : secondes, ou null (pas de compte à rebours)
 *  - countdown : retour de useCountdown
 */
export function QuestionPrompt({ stageTheme, timeLimit, countdown }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <Text
          style={[
            theme.typography.headingSm,
            styles.question,
            { color: stageTheme.primaryText },
          ]}
        >
          What song uses this sample ?
        </Text>
        {timeLimit != null && (
          <CountdownTimer
            timeLimit={timeLimit}
            countdown={countdown}
            palette={stageTheme.palette}
          />
        )}
      </View>
      {timeLimit != null && !countdown.started && (
        <Text style={[styles.hint, { color: stageTheme.primaryText }]}>
          The countdown starts once the sample has played to the end.
        </Text>
      )}
    </View>
  );
}

export default QuestionPrompt;

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 8,
  },
  question: {
    flexShrink: 1,
  },
  hint: {
    ...theme.typography.bodySmCondensed,
    marginTop: 4,
  },
});
