// src/components/TrackHeader.js
//
// Cover d'un morceau avec, à sa droite, son titre, son artiste et son
// année, puis les `children` (bouton de lecture, texte bpm…).
//  - grand écran : cover de taille fixe, textes centrés à côté
//  - mobile : la cover prend la hauteur du bloc textes + bouton

import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { parseTrackTitle } from '../lib/trackTitle';
import { useLayout } from '../lib/useLayout';
import { theme } from '../theme/theme';

// Mobile : bornes de la cover (la largeur max est une part de la ligne,
// pour laisser assez de place au titre et au bouton)
const NARROW_MIN_COVER = 88;
const NARROW_MAX_COVER_RATIO = 0.4;

/**
 * Props :
 *  - title : "Artiste - Morceau (1999)"
 *  - coverSource
 *  - color : couleur des textes
 *  - label? : petite ligne au-dessus du titre ("Original sample", "Answer"…)
 */
export function TrackHeader({ title, coverSource, color, label, children }) {
  const { isWide, isLarge } = useLayout();
  const { artist, song, year } = parseTrackTitle(title);

  // Mobile : on mesure la ligne (largeur) et le bloc de droite (hauteur)
  const [rowWidth, setRowWidth] = useState(0);
  const [blockHeight, setBlockHeight] = useState(0);

  let coverSize;
  if (isWide) {
    coverSize = isLarge ? 220 : 170;
  } else if (rowWidth && blockHeight) {
    coverSize = Math.round(
      Math.max(
        NARROW_MIN_COVER,
        Math.min(blockHeight, rowWidth * NARROW_MAX_COVER_RATIO)
      )
    );
  } else {
    coverSize = 112;
  }

  // On ne met à jour qu'au-delà d'un pixel d'écart : la cover change la
  // largeur du texte, donc sa hauteur ; ça se stabilise en un ou deux passages.
  const handleRowLayout = (e) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - rowWidth) > 1) setRowWidth(w);
  };
  const handleBlockLayout = (e) => {
    const h = e.nativeEvent.layout.height;
    if (Math.abs(h - blockHeight) > 1) setBlockHeight(h);
  };

  return (
    <View
      style={[styles.row, !isWide && styles.rowNarrow]}
      onLayout={isWide ? undefined : handleRowLayout}
    >
      <View style={[styles.cover, { width: coverSize, height: coverSize }]}>
        {coverSource && (
          <Image source={coverSource} style={styles.coverImage} resizeMode="cover" />
        )}
      </View>

      <View
        style={styles.texts}
        onLayout={isWide ? undefined : handleBlockLayout}
      >
        {!!label && (
          <Text style={[styles.label, { color }]} numberOfLines={1}>
            {label}
          </Text>
        )}
        <Text
          style={[isLarge ? theme.typography.headingMd : theme.typography.headingSm, { color }]}
          numberOfLines={isWide ? 3 : 2}
        >
          {song}
        </Text>
        {(!!artist || !!year) && (
          <Text style={[styles.artist, { color }]} numberOfLines={isWide ? 2 : 1}>
            {artist}
            {!!year && (
              <Text style={styles.year}>
                {artist ? '  ·  ' : ''}
                {year}
              </Text>
            )}
          </Text>
        )}

        {children && <View style={styles.children}>{children}</View>}
      </View>
    </View>
  );
}

export default TrackHeader;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  // Mobile : cover et bloc de droite alignés en haut (même hauteur)
  rowNarrow: {
    alignItems: 'flex-start',
  },
  cover: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'rgba(0, 0, 0, 0.12)',
  },
  coverImage: {
    width: '100%',
    height: '100%',
  },
  texts: {
    flex: 1,
    minWidth: 0,
    marginLeft: 16,
  },
  label: {
    ...theme.typography.bodySmCondensed,
    textTransform: 'uppercase',
    letterSpacing: 1,
    opacity: 0.8,
    marginBottom: 2,
  },
  artist: {
    ...theme.typography.bodyMd,
    marginTop: 2,
  },
  year: {
    ...theme.typography.bodySmCondensed,
    opacity: 0.8,
  },
  // Les enfants prennent la largeur du bloc (le bouton de lecture
  // rétrécit si besoin, voir SamplePlayButton)
  children: {
    marginTop: 10,
    alignItems: 'stretch',
    gap: 6,
  },
});
