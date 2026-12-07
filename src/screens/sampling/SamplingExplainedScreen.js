// src/screens/sampling/SamplingExplainedScreen.js
//
// Texte explicatif : ce qu'est le sampling, en quelques paragraphes.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

// Titre et texte : samplingExplained.sections.<id> dans src/i18n
const SECTIONS = ['borrow', 'transform', 'example', 'interpolation', 'permission', 'game'];

/**
 * - onWatch : ouvrir la vidéo
 * - playLabel / onPlay : bouton principal en bas de page
 */
export function SamplingExplainedScreen({ onBack, onWatch, playLabel, onPlay }) {
  const t = useT();
  return (
    <ScreenContainer scroll style={styles.container} contentStyle={styles.content}>
      <View style={styles.backButtonWrapper}>
        <Button variant="light" tone="rouge" size="sm" title={t('common.back')} onPress={onBack} />
      </View>
      <Text style={[theme.typography.headingLg, styles.title]}>
        {t('samplingExplained.title')}
      </Text>

      <View style={styles.sections}>
        {SECTIONS.map((id) => (
          <View key={id} style={styles.card}>
            <Text style={[theme.typography.headingSm, styles.cardTitle]}>
              {t(`samplingExplained.sections.${id}.title`)}
            </Text>
            <Text style={styles.cardText}>{t(`samplingExplained.sections.${id}.text`)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.buttons}>
        <Button
          title={playLabel ?? t('home.play')}
          variant="solid"
          tone="green"
          size="lg"
          onPress={onPlay}
        />
        <Button
          title={t('samplingExplained.watchVideo')}
          variant="light"
          tone="rouge"
          size="lg"
          onPress={onWatch}
        />
      </View>
    </ScreenContainer>
  );
}

export default SamplingExplainedScreen;

const styles = StyleSheet.create({
  container: { backgroundColor: theme.colors.rouge[500] },
  content: { paddingHorizontal: 24, paddingVertical: 24 },
  backButtonWrapper: { width: 120, alignSelf: 'flex-start', marginBottom: 16 },
  title: { color: theme.colors.rouge[100], marginBottom: 8 },
  sections: { marginTop: 12, gap: 12 },
  card: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    borderWidth: 3,
    borderColor: theme.colors.rouge[700],
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardTitle: { color: theme.colors.rouge[700], marginBottom: 2 },
  cardText: { ...theme.typography.bodyMd, color: theme.colors.rouge[900] },
  buttons: { marginTop: 28, gap: 16 },
});
