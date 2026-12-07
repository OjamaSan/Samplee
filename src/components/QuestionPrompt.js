// src/components/QuestionPrompt.js
//
// Intitulé de la question et, si la partie a une limite de temps, le
// compte à rebours à sa droite. « Borrowed » couvre samples,
// interpolations, et plus tard covers, remixes… (voir borrowType.js).
// Pas d'année dans l'intitulé : un titre peut avoir été repris par
// plusieurs morceaux de différentes années, tous acceptés (voir
// acceptedAnswers).

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n';
import { theme } from '../theme/theme';
import { CountdownTimer } from './CountdownTimer';

/**
 * Props :
 *  - stageTheme : voir getStageTheme
 *  - timeLimit : secondes, ou null (pas de compte à rebours)
 *  - countdown : retour de useCountdown
 */
export function QuestionPrompt({ stageTheme, timeLimit, countdown }) {
  const t = useT();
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
          {t('question.prompt')}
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
