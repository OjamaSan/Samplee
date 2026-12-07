// src/screens/HowToPlayScreen.js
//
// Règles du jeu en bref : les étapes d'une question, puis les types de
// partie (mêmes textes que l'écran de choix, voir GameTypeScreen).

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { ScreenContainer } from '../components/ScreenContainer';
import { GAME_TYPES, SHOW_DIFFICULTY_PICKER } from '../config/gameConfig';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

// Titre et texte : howToPlay.steps.<id> dans src/i18n
const STEPS = ['stage', 'listen', 'answer', 'score', 'reveal'];

export function HowToPlayScreen({ onBack, onPlay }) {
  const t = useT();
  return (
    <ScreenContainer scroll style={styles.container} contentStyle={styles.content}>
      <View style={styles.backButtonWrapper}>
        <Button
          variant="light"
          tone="rouge"
          size="sm"
          title={t('common.back')}
          onPress={onBack}
        />
      </View>

      <Text style={[theme.typography.headingLg, styles.title]}>
        {t('howToPlay.title')}
      </Text>

      <View style={styles.steps}>
        {STEPS.map((id, index) => (
          <View key={id} style={styles.card}>
            <View style={styles.stepNumber}>
              <Text style={styles.stepNumberText}>{index + 1}</Text>
            </View>
            <View style={styles.cardTexts}>
              <Text style={[theme.typography.headingSm, styles.cardTitle]}>
                {t(`howToPlay.steps.${id}.title`)}
              </Text>
              <Text style={styles.cardText}>{t(stepTextKey(id))}</Text>
            </View>
          </View>
        ))}
      </View>

      <Text style={[theme.typography.headingSm, styles.sectionTitle]}>
        {t('howToPlay.modesTitle')}
      </Text>
      <View style={styles.modes}>
        {GAME_TYPES.filter((type) => type.enabled).map((type) => (
          <Text key={type.id} style={styles.modeText}>
            <Text style={styles.modeName}>{t('howToPlay.modeName', { name: t(`gameType.types.${type.id}.title`) })}</Text>
            {t(`gameType.types.${type.id}.description`)}
          </Text>
        ))}
      </View>

      <View style={styles.playButton}>
        <Button
          title={t('home.play')}
          variant="solid"
          tone="green"
          size="lg"
          onPress={onPlay}
        />
      </View>
    </ScreenContainer>
  );
}

// Étape « stage » : la difficulté n'est mentionnée que si on peut la choisir
function stepTextKey(id) {
  if (id === 'stage' && SHOW_DIFFICULTY_PICKER) return 'howToPlay.steps.stage.textWithDifficulty';
  return `howToPlay.steps.${id}.text`;
}

export default HowToPlayScreen;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  title: {
    color: theme.colors.rouge[100],
    marginBottom: 8,
  },
  steps: {
    marginTop: 20,
    gap: 12,
  },
  // Même carte que l'écran de choix du type de partie, sans relief
  // (elle ne se presse pas)
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    borderWidth: 3,
    borderColor: theme.colors.rouge[700],
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.rouge[700],
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: {
    ...theme.typography.headingSm,
    color: theme.colors.rouge[100],
  },
  cardTexts: {
    flex: 1,
    minWidth: 0,
  },
  cardTitle: {
    color: theme.colors.rouge[700],
    marginBottom: 2,
  },
  cardText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[900],
  },
  sectionTitle: {
    color: theme.colors.rouge[100],
    marginTop: 28,
    marginBottom: 8,
  },
  modes: {
    gap: 8,
  },
  modeText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
  },
  modeName: {
    fontFamily: 'Poppins-SemiBold',
  },
  playButton: {
    marginTop: 28,
  },
});
