// src/components/StreakFlame.js
//
// Petite flamme à côté du nom d'un joueur qui enchaîne les bonnes
// réponses (voir lib/streaks). Elle apparaît avec un rebond et "vacille"
// doucement tant que la série dure.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, Text } from 'react-native';
import { STREAK_MIN } from '../lib/streaks';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

const FLAME_BG = '#FF8A1F';
const FLAME_SHADE = '#C85A00';

/**
 * Props :
 *  - streak : nombre de bonnes réponses d'affilée (rien sous STREAK_MIN)
 */
export function StreakFlame({ streak, style }) {
  const t = useT();
  const visible = streak >= STREAK_MIN;
  const pop = useRef(new Animated.Value(0)).current;
  const flicker = useRef(new Animated.Value(0)).current;

  // Rebond à l'apparition et à chaque nouvelle bonne réponse
  useEffect(() => {
    if (!visible) return;
    pop.setValue(0);
    Animated.spring(pop, {
      toValue: 1,
      friction: 4,
      tension: 160,
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start();
  }, [visible, streak, pop]);

  useEffect(() => {
    if (!visible) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(flicker, {
          toValue: 1,
          duration: 450,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(flicker, {
          toValue: 0,
          duration: 450,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [visible, flicker]);

  if (!visible) return null;

  const scale = Animated.multiply(
    pop.interpolate({ inputRange: [0, 1], outputRange: [0.3, 1] }),
    flicker.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] })
  );
  const rotate = flicker.interpolate({
    inputRange: [0, 1],
    outputRange: ['-4deg', '4deg'],
  });

  return (
    <Animated.View
      style={[styles.pill, { transform: [{ scale }, { rotate }] }, style]}
      accessibilityLabel={t('streak.a11y', { count: streak })}
    >
      <Text style={styles.emoji}>🔥</Text>
      <Text style={styles.count}>{streak}</Text>
    </Animated.View>
  );
}

export default StreakFlame;

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: FLAME_BG,
    borderRadius: 999,
    paddingLeft: 4,
    paddingRight: 8,
    height: 24,
    marginLeft: 6,
    boxShadow: `0px 2px 0px ${FLAME_SHADE}`,
  },
  emoji: {
    fontSize: 14,
    lineHeight: 18,
  },
  count: {
    ...theme.typography.bodySmCondensed,
    color: '#FFFFFF',
    fontWeight: '700',
    marginLeft: 2,
  },
});
