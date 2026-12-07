// src/components/SampleTweaks.js
//
// Modifications appliquées au sample pendant la correction ("bpm +4",
// "pitch -1.5", "looped"…), affichées en étiquettes par-dessus la cover.
// Chaque nouvelle étiquette apparaît avec un rebond au moment où l'audio
// de correction l'atteint.

import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

const UP_COLOR = theme.colors.green[300];
const DOWN_COLOR = theme.colors.rouge[300];

/**
 * "bpm +4 / pitch +1 / looped" →
 * [{ key, kind: 'bpm', value: 4 }, { kind: 'pitch', value: 1 }, { kind: 'fx', label: 'looped' }]
 */
export function parseTweaks(text) {
  if (!text) return [];
  return text
    .split('/')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const match = part.match(/^(bpm|pitch)\s*([+-]?\d+(?:[.,]\d+)?)$/i);
      if (match) {
        const kind = match[1].toLowerCase();
        return {
          key: kind,
          kind,
          value: Number(match[2].replace(',', '.')),
          raw: match[2],
        };
      }
      return { key: part.toLowerCase(), kind: 'fx', label: part };
    });
}

function getFxIcon(label) {
  const l = label.toLowerCase();
  if (/chop|slic|splic|cut/.test(l)) return 'cut';
  if (/loop/.test(l)) return 'repeat';
  if (/revers/.test(l)) return 'play-back';
  return 'sparkles';
}

/**
 * Props :
 *  - text : texte de l'étape en cours (voir correctionSteps)
 *  - compact? : petite cover (mobile) → étiquettes plus petites
 */
export function SampleTweaks({ text, compact = false }) {
  const tweaks = parseTweaks(text);
  if (!tweaks.length) return null;

  return (
    <View style={[styles.overlay, compact && styles.overlayCompact]} pointerEvents="none">
      {tweaks.map((tweak) => (
        <TweakChip key={tweak.key} tweak={tweak} compact={compact} />
      ))}
    </View>
  );
}

function TweakChip({ tweak, compact }) {
  const t = useT();
  const pop = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 140,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [pop]);

  const iconSize = compact ? 12 : 15;
  const textStyle = [styles.text, compact && styles.textCompact];

  let content;
  if (tweak.kind === 'fx') {
    content = (
      <>
        <Ionicons name={getFxIcon(tweak.label)} size={iconSize} color="#FFFFFF" />
        <Text style={textStyle} numberOfLines={1}>
          {tweak.label}
        </Text>
      </>
    );
  } else {
    const up = tweak.value >= 0;
    const color = up ? UP_COLOR : DOWN_COLOR;
    content = (
      <>
        <Ionicons
          name={tweak.kind === 'bpm' ? 'speedometer' : 'musical-note'}
          size={iconSize}
          color="#FFFFFF"
        />
        <Text style={textStyle}>{tweak.kind === 'bpm' ? 'BPM' : 'Pitch'}</Text>
        <Ionicons name={up ? 'caret-up' : 'caret-down'} size={iconSize - 2} color={color} />
        <Text style={[textStyle, styles.value, { color }]}>
          {tweak.raw.replace(/^[+-]/, '')}
        </Text>
      </>
    );
  }

  const label =
    tweak.kind === 'fx'
      ? tweak.label
      : t(tweak.value >= 0 ? 'correction.tweakUp' : 'correction.tweakDown', {
          kind: tweak.kind,
          value: Math.abs(tweak.value),
        });

  return (
    <Animated.View
      accessibilityLabel={label}
      style={[
        styles.chip,
        compact && styles.chipCompact,
        {
          opacity: pop,
          transform: [
            { scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }) },
            { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) },
          ],
        },
      ]}
    >
      {content}
    </Animated.View>
  );
}

export default SampleTweaks;

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    left: 8,
    right: 8,
    bottom: 8,
    alignItems: 'flex-start',
    gap: 4,
  },
  overlayCompact: {
    left: 4,
    right: 4,
    bottom: 4,
    gap: 3,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    maxWidth: '100%',
    backgroundColor: 'rgba(20, 20, 20, 0.78)',
    borderRadius: 999,
    paddingHorizontal: 8,
    height: 26,
  },
  chipCompact: {
    paddingHorizontal: 5,
    height: 20,
    gap: 2,
  },
  text: {
    fontFamily: 'CabinCondensed-Regular',
    fontSize: 15,
    lineHeight: 18,
    color: '#FFFFFF',
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  textCompact: {
    fontSize: 12,
    lineHeight: 14,
  },
  value: {
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
});
