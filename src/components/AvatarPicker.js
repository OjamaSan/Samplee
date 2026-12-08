// src/components/AvatarPicker.js

// Grille d'avatars : les colonnes se partagent toute la largeur disponible
// (les avatars grandissent ou rétrécissent avec l'écran). Sur un écran
// étroit (mobile), on passe à moins de colonnes pour garder des avatars
// assez grands.

import React, { useState } from 'react';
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
  // Nombre de colonnes maximal (écran large)
  columns = 6,
}) {
  const [width, setWidth] = useState(0);
  const cols = pickColumns(width, columns);
  const cellWidth = `${100 / cols}%`;
  return (
    <View
      style={styles.grid}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
    >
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
// Taille minimale d'une case (avatar + espacement), en px
const MIN_CELL = 64;

// Plus grand nombre de colonnes (≤ max) qui garde des cases d'au moins
// MIN_CELL px. On privilégie les diviseurs de 12 (6, 4, 3) pour des
// rangées complètes avec la liste d'avatars actuelle.
function pickColumns(width, max) {
  if (!width) return max;
  const candidates = [max, 4, 3].filter((c) => c <= max);
  return candidates.find((c) => width / c >= MIN_CELL) ?? candidates[candidates.length - 1];
}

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
