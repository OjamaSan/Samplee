// src/screens/sampling/SamplingCheckScreen.js
//
// Avant la toute première partie sur l'appareil : tout le monde sait-il
// ce qu'est le sampling ? Sinon, on recommande fortement la vidéo.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

/**
 * - solo : un seul joueur (le texte s'adresse à lui, pas au groupe)
 * - onWatch / onRead / onSkip : vidéo, texte explicatif, ou jouer
 *   directement
 */
export function SamplingCheckScreen({ solo, onBack, onWatch, onRead, onSkip }) {
  const t = useT();
  const who = solo ? 'solo' : 'group';
  return (
    <ScreenContainer scroll style={styles.container} contentStyle={styles.content}>
      <View style={styles.backButtonWrapper}>
        <Button variant="light" tone="rouge" size="sm" title={t('common.back')} onPress={onBack} />
      </View>

      <Text style={styles.emoji}>🎧</Text>
      <Text style={[theme.typography.headingLg, styles.title]}>
        {t(`samplingCheck.title.${who}`)}
      </Text>
      <Text style={styles.text}>{t('samplingCheck.text')}</Text>
      <View style={styles.recommend}>
        <Text style={styles.recommendText}>{t(`samplingCheck.recommend.${who}`)}</Text>
      </View>

      <View style={styles.buttons}>
        <Button
          title={t('samplingCheck.watch')}
          variant="solid"
          tone="green"
          size="lg"
          onPress={onWatch}
        />
        <Button
          title={t('samplingCheck.read')}
          variant="light"
          tone="rouge"
          size="lg"
          onPress={onRead}
        />
        <Button
          title={t(`samplingCheck.skip.${who}`)}
          variant="light"
          tone="rouge"
          size="lg"
          onPress={onSkip}
        />
      </View>
    </ScreenContainer>
  );
}

export default SamplingCheckScreen;

const styles = StyleSheet.create({
  container: { backgroundColor: theme.colors.rouge[500] },
  content: { paddingHorizontal: 24, paddingVertical: 24 },
  backButtonWrapper: { width: 120, alignSelf: 'flex-start', marginBottom: 16 },
  emoji: { fontSize: 48, lineHeight: 56, marginBottom: 8 },
  title: { color: theme.colors.rouge[100], marginBottom: 12 },
  text: { ...theme.typography.bodyMd, color: theme.colors.rouge[100] },
  recommend: {
    marginTop: 16,
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  recommendText: {
    ...theme.typography.bodyMd,
    fontFamily: 'Poppins-SemiBold',
    color: theme.colors.rouge[100],
  },
  buttons: { marginTop: 28, gap: 16 },
});
