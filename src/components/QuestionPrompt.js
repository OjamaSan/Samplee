// src/components/QuestionPrompt.js
//
// Intitulé de la question ("What 2008 song uses this sample ?", avec
// l'année de la réponse attendue pour aider) et, si la partie
// a une limite de temps, le compte à rebours à sa droite.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { parseTrackTitle } from '../lib/trackTitle';
import { theme } from '../theme/theme';
import { CountdownTimer } from './CountdownTimer';

/**
 * Props :
 *  - question : question en cours (l'année vient de answerTitle)
 *  - stageTheme : voir getStageTheme
 *  - timeLimit : secondes, ou null (pas de compte à rebours)
 *  - countdown : retour de useCountdown
 */
export function QuestionPrompt({ question, stageTheme, timeLimit, countdown }) {
  const { year } = parseTrackTitle(question?.answerTitle);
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
          {year ? `What ${year} song uses this sample ?` : 'What song uses this sample ?'}
        </Text>
        {timeLimit != null && (
          <CountdownTimer
            timeLimit={timeLimit}
            countdown={countdown}
            palette={stageTheme.palette}
          />
        )}
      </View>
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
});
