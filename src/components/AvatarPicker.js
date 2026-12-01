// src/components/AvatarPicker.js

// Grille d'avatars : les colonnes se partagent toute la largeur disponible
// (les avatars grandissent ou rétrécissent avec l'écran).

import React from 'react';
import {
  View,
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import { theme } from '../theme/theme';
import { AVATARS } from '../data/avatars';

export function AvatarPicker({
  avatars = AVATARS,
  selectedId,
  onSelect,
  // Avatars déjà choisis par d'autres joueurs : affichés en transparence
  // (toujours sélectionnables, c'est juste une indication).
  dimmedIds = [],
  columns = 5,
}) {
  const cellWidth = `${100 / columns}%`;
  return (
    <View style={styles.grid}>
      {avatars.map((avatar) => {
        const isSelected = avatar.id === selectedId;
        const isDimmed = !isSelected && dimmedIds.includes(avatar.id);

        return (
          <View key={avatar.id} style={[styles.cell, { width: cellWidth }]}>
            <Pressable
              onPress={() => onSelect?.(avatar.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: isSelected }}
              accessibilityLabel={avatar.label}
              style={[
                styles.avatarWrapper,
                isSelected && styles.avatarWrapperSelected,
                isDimmed && styles.avatarWrapperDimmed,
              ]}
            >
              <Image
                source={avatar.source}
                style={styles.avatarImage}
              />
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const GAP = 10;

const styles = StyleSheet.create({
  // Les marges négatives compensent l'espacement des cases sur les bords
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    margin: -GAP / 2,
  },
  cell: {
    padding: GAP / 2,
  },
  avatarWrapper: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: theme.colors.gray[200],
    borderWidth: 4,
    borderColor: 'transparent',
  },
  avatarWrapperSelected: {
    borderColor: theme.colors.rouge[500],
  },
  avatarWrapperDimmed: {
    opacity: 0.35,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
});
