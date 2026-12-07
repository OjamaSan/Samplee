// src/components/SamplePlayButton.js
//
// Bouton de lecture d'un extrait : pendant la lecture, il reste enfoncé,
// affiche "Now playing" et se remplit comme une barre de progression.
// Avec onStop, un bouton stop rouge est affiché à sa droite.
// L'alignement (centré, à gauche…) est laissé au parent ; le bouton
// de lecture rétrécit si sa ligne est plus étroite que 200 px + stop.

import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { theme } from '../theme/theme';
import { useT } from '../i18n';
import { Button } from './Button';

/**
 * Props :
 *  - label : texte au repos ("Play sample", "Reveal answer", "Waiting host"…)
 *  - playingLabel? : texte pendant la lecture (défaut "Now playing")
 *  - isPlaying : lecture en cours
 *  - progress : Animated.Value 0 → 1 (voir usePlaybackProgress)
 *  - onPlay? : absent → bouton désactivé (ex. joueur qui n'est pas l'hôte)
 *  - onStop? : affiche le bouton stop
 *  - tone : couleur du stage
 */
export function SamplePlayButton({
  label,
  playingLabel,
  isPlaying,
  progress,
  onPlay,
  onStop,
  tone,
  style,
}) {
  const t = useT();
  const onRedBackground = tone === 'rouge';
  return (
    <View style={[styles.row, style]}>
      <Button
        variant="light"
        tone={tone}
        size="sm"
        title={isPlaying ? playingLabel ?? t('question.nowPlaying') : label}
        active={isPlaying}
        progress={progress}
        disabled={!onPlay}
        // Pendant la lecture, seul le bouton stop l'interrompt
        onPress={isPlaying ? undefined : onPlay}
        style={styles.playButton}
      />
      {onStop && (
        <Button
          // Sur un fond rouge (stage Mix), un bouton rouge plein se
          // confondrait avec le fond : version claire, carré rouge.
          variant={onRedBackground ? 'light' : 'solid'}
          tone="rouge"
          size="sm"
          icon={
            <Ionicons
              name="stop"
              size={18}
              color={onRedBackground ? theme.colors.rouge[500] : theme.colors.rouge[100]}
            />
          }
          disabled={!isPlaying}
          onPress={onStop}
          style={styles.stopButton}
        />
      )}
    </View>
  );
}

export default SamplePlayButton;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  // 200 px, mais rétrécit si la place manque (en-tête mobile)
  playButton: {
    flexBasis: 200,
    flexShrink: 1,
    minWidth: 0,
  },
  stopButton: {
    width: 44,
  },
});
