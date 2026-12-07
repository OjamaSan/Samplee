// src/screens/StageEndScreen.js

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { Button } from '@/src/components/Button';
import { theme } from '@/src/theme/theme';
import { getStageById, getStageTitle } from '@/src/data/stages';
import { useT } from '@/src/i18n';
import { getStageTheme } from '@/src/theme/stageTheme';

/**
 * Props :
 *  - stageId
 *  - onSeeAnswers() : si absent (joueur en ligne qui n'est pas l'hôte),
 *    on affiche un message d'attente au lieu du bouton.
 */
export function StageEndScreen({ stageId, onSeeAnswers }) {
  const t = useT();
  const stage = getStageById(stageId);
  const stageLabel = stage ? getStageTitle(stage) : stageId;
  // Une ligne de texte par ligne de la traduction
  const completedLines = t('stageEnd.completed', { stage: stageLabel }).split('\n');

  const stageTheme = getStageTheme(stageId);
  const tone = stageTheme.family;

  return (
    <ScreenContainer
      style={[
        styles.container,
        { backgroundColor: stageTheme.background },
      ]}
    >
      <View style={styles.content}>
        {completedLines.map((line, index) => (
          <Text
            key={index}
            style={[
              theme.typography.headingSm,
              styles.text,
              { color: stageTheme.primaryText },
            ]}
          >
            {line}
          </Text>
        ))}

        <View style={styles.spacer} />

        {onSeeAnswers ? (
          <Text
            style={[
              theme.typography.bodyMd,
              styles.text,
              { color: stageTheme.primaryText },
            ]}
          >
            {t('stageEnd.startHint')}
          </Text>
        ) : (
          <Text
            style={[
              theme.typography.bodyMd,
              styles.text,
              { color: stageTheme.primaryText },
            ]}
          >
            {t('stageEnd.hostHint')}
          </Text>
        )}
      </View>

      {onSeeAnswers && (
        <View style={styles.footer}>
          <Button
            variant="light"
            tone={tone}
            size="lg"
            title={t('stageEnd.seeAnswers')}
            onPress={onSeeAnswers}
          />
        </View>
      )}
    </ScreenContainer>
  );
}

export default StageEndScreen;

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    flex: 1,
    justifyContent: 'space-between',
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    textAlign: 'center',
    marginBottom: 4,
  },
  spacer: {
    height: 24,
  },
  footer: {
    alignItems: 'center',
  },
});
