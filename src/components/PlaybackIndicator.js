// src/components/PlaybackIndicator.js
//
// Son sur chaque appareil (Remote) : signale clairement qu'un extrait est
// en train de jouer (les joueurs n'ont pas de bouton de lecture), ou qu'il
// se charge. Si le navigateur a bloqué la lecture automatique, propose
// d'activer le son.

import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useT } from '../i18n';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { theme } from '../theme/theme';
import { Button } from './Button';

/**
 * Props :
 *  - playback : retour de useOnlinePlayback
 *  - kind : 'sample' | 'correction'
 *  - color : couleur du texte
 *  - tone : couleur du stage (bouton "Activer le son")
 *  - showWaiting : affiche "Chargement…" tant que la lecture n'est pas
 *    lancée (faux si elle n'est plus attendue, ex. réponse déjà révélée)
 */
export function PlaybackIndicator({ playback, kind, color, tone, showWaiting = true }) {
  const t = useT();
  const pulse = useRef(new Animated.Value(1)).current;
  const playing = playback.isPlaying;

  useEffect(() => {
    if (!playing) {
      pulse.setValue(1);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1.25,
          duration: 450,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(pulse, {
          toValue: 1,
          duration: 450,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [playing, pulse]);

  if (playback.needsUnlock) {
    return (
      <Button
        variant="solid"
        tone={tone}
        size="sm"
        title={t('playback.enableSound')}
        icon={<Ionicons name="volume-high" size={18} color={theme.colors.rouge[100]} />}
        onPress={playback.unlock}
      />
    );
  }

  let label = null;
  if (playing) label = t(kind === 'correction' ? 'playback.correctionPlaying' : 'playback.samplePlaying');
  else if (playback.waiting && showWaiting) label = t('playback.loading');
  if (!label) return null;

  return (
    <View style={styles.row} accessibilityLiveRegion="polite">
      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Ionicons
          name={playing ? 'musical-notes' : 'hourglass-outline'}
          size={18}
          color={color}
        />
      </Animated.View>
      <Text style={[styles.text, { color }]}>{label}</Text>
    </View>
  );
}

export default PlaybackIndicator;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 22,
  },
  text: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
    lineHeight: 20,
  },
});
