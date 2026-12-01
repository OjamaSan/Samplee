// src/components/TrackHeader.js
//
// Cover d'un morceau avec, à sa droite, son titre, son artiste et son
// année, puis les `children` (bouton de lecture, texte bpm…).
//  - grand écran : cover de taille fixe, textes centrés à côté
//  - mobile : la taille de la cover dépend seulement de la largeur de
//    l'écran, jamais du texte : elle ne bouge pas quand la cover de la
//    question laisse place à celle de la réponse (titre plus long…)
// La cover est encadrée d'un liseré clair et posée sur une ombre (nette +
// floue, comme les boutons) pour ressortir sur le fond du stage.

import React, { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { parseTrackTitle } from '../lib/trackTitle';
import { useLayout } from '../lib/useLayout';
import { theme } from '../theme/theme';

// Mobile : la cover prend une part de la ligne, entre deux bornes, pour
// laisser assez de place au titre et au bouton
const NARROW_MIN_COVER = 96;
const NARROW_MAX_COVER = 150;
const NARROW_COVER_RATIO = 0.36;
const COVER_FRAME = 3;

/**
 * Props :
 *  - title : "Artiste - Morceau (1999)"
 *  - coverSource
 *  - color : couleur des textes
 *  - label? : petite ligne au-dessus du titre ("Original sample", "Answer"…)
 *  - renderCoverOverlay? : (coverSize) => élément affiché par-dessus la
 *    cover (ex. modifications du sample, voir SampleTweaks)
 */
export function TrackHeader({
  title,
  coverSource,
  color,
  label,
  renderCoverOverlay,
  children,
}) {
  const { isWide, isLarge } = useLayout();
  const { artist, song, year } = parseTrackTitle(title);

  // Mobile : on mesure la largeur de la ligne
  const [rowWidth, setRowWidth] = useState(0);

  let coverSize;
  if (isWide) {
    coverSize = isLarge ? 220 : 170;
  } else if (rowWidth) {
    coverSize = Math.round(
      Math.min(
        NARROW_MAX_COVER,
        Math.max(NARROW_MIN_COVER, rowWidth * NARROW_COVER_RATIO)
      )
    );
  } else {
    coverSize = 120;
  }

  const handleRowLayout = (e) => {
    const w = e.nativeEvent.layout.width;
    if (Math.abs(w - rowWidth) > 1) setRowWidth(w);
  };

  return (
    <View
      style={[styles.row, !isWide && styles.rowNarrow]}
      onLayout={isWide ? undefined : handleRowLayout}
    >
      {/* Cadre (liseré + ombre) puis image arrondie à l'intérieur */}
      <View style={[styles.coverFrame, { width: coverSize, height: coverSize }]}>
        <View style={styles.cover}>
          {coverSource && (
            <Image source={coverSource} style={styles.coverImage} resizeMode="cover" />
          )}
          {renderCoverOverlay?.(coverSize)}
        </View>
      </View>

      <View style={styles.texts}>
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
  // Mobile : cover et bloc de droite alignés en haut
  rowNarrow: {
    alignItems: 'flex-start',
  },
  coverFrame: {
    padding: COVER_FRAME,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.92)',
    boxShadow:
      '0px 5px 0px rgba(0, 0, 0, 0.16), 0px 12px 24px rgba(0, 0, 0, 0.22)',
    // pas de rétrécissement : la taille est fixée plus haut
    flexShrink: 0,
  },
  cover: {
    flex: 1,
    borderRadius: 14 - COVER_FRAME,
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
