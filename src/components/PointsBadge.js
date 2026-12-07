// src/components/PointsBadge.js
//
// Points gagnés par un joueur sur une question, bien visibles :
//  - +2 : vert vif (artiste et titre trouvés)
//  - +1 : vert clair (l'un des deux)
//  - +0 : gris
//  - score null : "?" aux couleurs du stage (pas encore révélé)
// Le badge "saute" au moment où les points apparaissent.
// AnswerChecks affiche en plus le détail artiste / titre.

import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

const { green, gray } = theme.colors;

function getColors(score, palette) {
  if (score == null) {
    return { bg: palette[200], shade: palette[300], text: palette[700] };
  }
  if (score >= 2) return { bg: green[500], shade: green[700], text: '#FFFFFF' };
  if (score === 1) return { bg: green[300], shade: green[500], text: green[900] };
  return { bg: gray[200], shade: gray[300], text: gray[700] };
}

/**
 * Props :
 *  - score : 0 | 1 | 2, ou null (caché)
 *  - palette : palette du stage (état caché)
 *  - delay? : décalage de l'animation (ms), pour faire apparaître les
 *    joueurs les uns après les autres
 */
export function PointsBadge({ score, palette, delay = 0, style }) {
  const t = useT();
  const pop = useRef(new Animated.Value(score == null ? 1 : 0)).current;
  const hidden = score == null;

  useEffect(() => {
    if (hidden) {
      pop.setValue(1);
      return undefined;
    }
    pop.setValue(0);
    const anim = Animated.sequence([
      Animated.delay(delay),
      Animated.spring(pop, {
        toValue: 1,
        friction: 4,
        tension: 140,
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]);
    anim.start();
    return () => anim.stop();
  }, [hidden, score, delay, pop]);

  const colors = getColors(score, palette);
  const scale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.2, 1] });

  return (
    <Animated.View
      style={[
        styles.badge,
        {
          backgroundColor: colors.bg,
          boxShadow: `0px 3px 0px ${colors.shade}`,
          transform: [{ scale }],
        },
        style,
      ]}
      accessibilityLabel={
        hidden ? t('correction.pointsHidden') : t('correction.points', { count: score })
      }
    >
      <Text style={[styles.text, { color: colors.text }]}>
        {hidden ? '?' : `+${score}`}
      </Text>
    </Animated.View>
  );
}

/**
 * Détail sous le nom : "✓ Artist  ✗ Song".
 *  - result : { artistOk, songOk }
 */
export function AnswerChecks({ result, color, style }) {
  const t = useT();
  return (
    <View style={[styles.checks, style]}>
      <Check ok={result.artistOk} label={t('correction.artist')} color={color} />
      <Check ok={result.songOk} label={t('correction.song')} color={color} />
    </View>
  );
}

function Check({ ok, label, color }) {
  return (
    <View style={[styles.check, ok ? styles.checkOk : styles.checkKo]}>
      <Ionicons
        name={ok ? 'checkmark' : 'close'}
        size={13}
        color={ok ? green[700] : gray[500]}
      />
      <Text
        style={[
          styles.checkText,
          { color: ok ? green[900] : color },
          !ok && styles.checkTextKo,
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

export default PointsBadge;

const styles = StyleSheet.create({
  badge: {
    minWidth: 48,
    height: 40,
    borderRadius: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  text: {
    ...theme.typography.headingSm,
    fontVariant: ['tabular-nums'],
  },
  checks: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingLeft: 4,
    paddingRight: 7,
    height: 20,
    gap: 2,
  },
  checkOk: {
    backgroundColor: green[200],
  },
  checkKo: {
    backgroundColor: 'rgba(0, 0, 0, 0.06)',
  },
  checkText: {
    fontFamily: 'CabinCondensed-Regular',
    fontSize: 13,
    lineHeight: 16,
  },
  checkTextKo: {
    opacity: 0.6,
    textDecorationLine: 'line-through',
  },
});
