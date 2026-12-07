// src/screens/sampling/WhatIsSamplingScreen.js
//
// « What is sampling? » (menu principal) : regarder la vidéo ou lire le
// texte explicatif.

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { ChoiceCard } from '../../components/ChoiceCard';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

export function WhatIsSamplingScreen({ onBack, onWatch, onRead }) {
  const t = useT();
  return (
    <ScreenContainer scroll style={styles.container} contentStyle={styles.content}>
      <View style={styles.backButtonWrapper}>
        <Button variant="light" tone="rouge" size="sm" title={t('common.back')} onPress={onBack} />
      </View>
      <Text style={[theme.typography.headingLg, styles.title]}>{t('whatIsSampling.title')}</Text>
      <Text style={styles.intro}>{t('whatIsSampling.intro')}</Text>
      <View style={styles.choices}>
        <ChoiceCard
          title={t('whatIsSampling.watch.title')}
          description={t('whatIsSampling.watch.description')}
          onPress={onWatch}
        />
        <ChoiceCard
          title={t('whatIsSampling.read.title')}
          description={t('whatIsSampling.read.description')}
          onPress={onRead}
        />
      </View>
    </ScreenContainer>
  );
}

export default WhatIsSamplingScreen;

const styles = StyleSheet.create({
  container: { backgroundColor: theme.colors.rouge[500] },
  content: { paddingHorizontal: 24, paddingVertical: 24 },
  backButtonWrapper: { width: 120, alignSelf: 'flex-start', marginBottom: 16 },
  title: { color: theme.colors.rouge[100], marginBottom: 8 },
  intro: { ...theme.typography.bodyMd, color: theme.colors.rouge[100] },
  choices: { marginTop: 24, gap: 12 },
});
