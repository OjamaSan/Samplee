// src/components/ChoiceCard.js
//
// Carte cliquable titre + description, sur fond rouge (même style que les
// cartes du choix de type de partie).

import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { theme } from '../theme/theme';

export function ChoiceCard({ title, description, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
    >
      <Text style={[theme.typography.headingSm, styles.title]}>{title}</Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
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
  title: {
    color: theme.colors.rouge[700],
    marginBottom: 4,
  },
  description: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[900],
  },
});
