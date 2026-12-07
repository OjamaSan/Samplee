// src/screens/GameTypeScreen.js
//
// Choix du type de partie : solo, ou l'un des modes multijoueur.

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { ScreenContainer } from '../components/ScreenContainer';
import { GAME_TYPES } from '../config/gameConfig';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

// titleKey : titre du groupe (src/i18n), aucun pour le solo
const GROUPS = [
  { id: 'solo', titleKey: null },
  { id: 'multi', titleKey: 'gameType.multiplayer' },
];

export function GameTypeScreen({ onBack, onSelect }) {
  const t = useT();
  return (
    <ScreenContainer
      scroll
      style={styles.container}
      contentStyle={styles.content}
    >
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
        {t('gameType.title')}
      </Text>

      {GROUPS.map((group) => (
        <View key={group.id} style={styles.group}>
          {group.titleKey && (
            <Text style={[theme.typography.headingSm, styles.groupTitle]}>
              {t(group.titleKey)}
            </Text>
          )}
          {GAME_TYPES.filter((type) => type.group === group.id).map((type) => (
            <GameTypeCard
              key={type.id}
              type={type}
              onPress={() => onSelect?.(type.id)}
            />
          ))}
        </View>
      ))}
    </ScreenContainer>
  );
}

function GameTypeCard({ type, onPress }) {
  const t = useT();
  const disabled = !type.enabled;
  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      style={({ pressed }) => [
        styles.card,
        disabled && styles.cardDisabled,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={styles.cardHeader}>
        <Text
          style={[
            theme.typography.headingSm,
            styles.cardTitle,
          ]}
        >
          {t(`gameType.types.${type.id}.title`)}
        </Text>
        {disabled && (
          <View style={styles.soonTag}>
            <Text style={styles.soonText}>{t('common.comingSoon')}</Text>
          </View>
        )}
      </View>
      <Text style={styles.cardDescription}>
        {t(`gameType.types.${type.id}.description`)}
      </Text>
    </Pressable>
  );
}

export default GameTypeScreen;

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
  group: {
    marginTop: 16,
    gap: 12,
  },
  groupTitle: {
    color: theme.colors.rouge[100],
  },
  card: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    borderWidth: 3,
    borderColor: theme.colors.rouge[700],
    paddingHorizontal: 16,
    paddingVertical: 14,
    // Même ombre décalée que les boutons du DS
    boxShadow: `0px 5px 0px ${theme.colors.rouge[700]}`,
    marginBottom: 5,
  },
  cardPressed: {
    transform: [{ translateY: 5 }],
    boxShadow: 'none',
  },
  // Pas encore disponible : carte estompée, sans relief
  cardDisabled: {
    opacity: 0.6,
    boxShadow: 'none',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 4,
  },
  cardTitle: {
    color: theme.colors.rouge[700],
    flexShrink: 1,
  },
  cardDescription: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[900],
  },
  soonTag: {
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  soonText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[100],
  },
});
