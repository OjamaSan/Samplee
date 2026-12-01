// src/components/Confetti.js
//
// Pluie de confettis devant l'écran (fin de stage, fin de partie).
// À placer en dernier enfant d'une vue plein écran : elle la recouvre
// sans bloquer les clics.

import React, { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { theme } from '../theme/theme';

const { colors } = theme;
const COLORS = [
  colors.rouge[500],
  colors.blue[500],
  colors.green[500],
  colors.turquoise[500],
  colors.purple[500],
  colors.lime[300],
  '#FDCD09',
  '#FF8A1F',
];
const COUNT = 90;

function makePieces() {
  return Array.from({ length: COUNT }, (_, i) => ({
    id: i,
    x: Math.random(),
    color: COLORS[i % COLORS.length],
    width: 6 + Math.random() * 6,
    height: 10 + Math.random() * 8,
    round: Math.random() < 0.25,
    delay: Math.random() * 600,
    duration: 2200 + Math.random() * 1600,
    drift: (Math.random() - 0.5) * 160,
    spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 720),
  }));
}

/**
 * Props :
 *  - run : lance la pluie quand il passe à vrai (une seule fois)
 */
export function Confetti({ run }) {
  const { width, height } = useWindowDimensions();
  const pieces = useMemo(() => (run ? makePieces() : []), [run]);
  if (!run) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {pieces.map((piece) => (
        <Piece key={piece.id} piece={piece} width={width} height={height} />
      ))}
    </View>
  );
}

function Piece({ piece, width, height }) {
  const t = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const anim = Animated.timing(t, {
      toValue: 1,
      duration: piece.duration,
      delay: piece.delay,
      easing: Easing.in(Easing.quad),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    anim.start();
    return () => anim.stop();
  }, [t, piece]);

  const translateY = t.interpolate({
    inputRange: [0, 1],
    outputRange: [-40, height + 40],
  });
  const translateX = t.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, piece.drift, piece.drift * 0.4],
  });
  const rotate = t.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', `${piece.spin}deg`],
  });
  // Effet "feuille qui tourne" : la largeur apparente oscille
  const flip = t.interpolate({
    inputRange: [0, 0.25, 0.5, 0.75, 1],
    outputRange: [1, 0.2, 1, 0.2, 1],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: piece.x * width,
        width: piece.width,
        height: piece.round ? piece.width : piece.height,
        borderRadius: piece.round ? piece.width / 2 : 2,
        backgroundColor: piece.color,
        transform: [{ translateX }, { translateY }, { rotate }, { scaleX: flip }],
      }}
    />
  );
}

export default Confetti;
