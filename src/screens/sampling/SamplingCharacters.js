// src/screens/sampling/SamplingCharacters.js
//
// Éléments animés de la vidéo « What is sampling? » : les personnages
// (tête d'avatar sur un corps simple, qui s'agitent quand ils parlent, un
// peu à la South Park) et le vinyle qui tourne.

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';
import { USE_NATIVE_DRIVER } from '../../lib/motion';

/**
 * Personnage : tête d'avatar posée sur un buste.
 *  - head : image de la tête (fond transparent)
 *  - size : largeur de la tête (px)
 *  - speaking : il parle → la tête sautille et pivote par à-coups
 *  - mouth? : { x, y, width } en fractions de la tête : bouche qui s'ouvre
 *    quand il parle (Thomas a une bouche dessinée, pas Guy-Man)
 *  - pixelMouth? : { x, y, pixels, pixel, color } : bouche en gros pixels
 *    affichée sur la visière (Guy-Man) : centre (x, y) et taille d'un pixel
 *    en fractions de la tête, nombre de pixels de large
 *  - groove? : { beatMs, originMs } : de la musique joue → la tête hoche
 *    en rythme. originMs = heure (Date.now) d'un temps fort.
 *  - bodyColor : couleur du buste
 */
export function SamplingCharacter({ head, size, speaking, mouth, pixelMouth, groove, bodyColor }) {
  const bob = useRef(new Animated.Value(0)).current;
  const nod = useRef(new Animated.Value(0)).current;
  const beatMs = groove?.beatMs;
  const originMs = groove?.originMs;

  // Hochement de tête en rythme : la tête descend sur chaque temps
  useEffect(() => {
    if (!beatMs) {
      Animated.timing(nod, { toValue: 0, duration: 150, useNativeDriver: USE_NATIVE_DRIVER }).start();
      return undefined;
    }
    let loop = null;
    // Attente jusqu'au prochain temps, puis boucle d'un temps
    const sincePulse = (((Date.now() - originMs) % beatMs) + beatMs) % beatMs;
    const timer = setTimeout(() => {
      nod.setValue(0);
      loop = Animated.loop(
        Animated.sequence([
          Animated.timing(nod, {
            toValue: 1,
            duration: beatMs * 0.22,
            easing: Easing.out(Easing.quad),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
          Animated.timing(nod, {
            toValue: 0,
            duration: beatMs * 0.78,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: USE_NATIVE_DRIVER,
          }),
        ])
      );
      loop.start();
    }, (beatMs - sincePulse) % beatMs);
    return () => {
      clearTimeout(timer);
      loop?.stop();
    };
  }, [beatMs, originMs, nod]);

  const tilt = useRef(new Animated.Value(0)).current;
  const jaw = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!speaking) {
      // Retour au repos
      Animated.parallel([
        Animated.timing(bob, { toValue: 0, duration: 120, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(tilt, { toValue: 0, duration: 120, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(jaw, { toValue: 0, duration: 80, useNativeDriver: USE_NATIVE_DRIVER }),
      ]).start();
      return undefined;
    }
    // Saccades volontairement grossières, à des rythmes différents pour
    // que ça ne paraisse pas mécanique
    const step = (value, toValue, duration) =>
      Animated.timing(value, {
        toValue,
        duration,
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      });
    const loops = [
      Animated.loop(
        Animated.sequence([
          step(bob, 1, 110),
          step(bob, 0, 110),
          step(bob, 0.6, 90),
          step(bob, 0, 130),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          step(tilt, 1, 260),
          step(tilt, -1, 300),
          step(tilt, 0.4, 220),
          step(tilt, -0.6, 260),
        ])
      ),
      Animated.loop(
        Animated.sequence([
          step(jaw, 1, 100),
          step(jaw, 0.2, 90),
          step(jaw, 0.8, 120),
          step(jaw, 0, 110),
        ])
      ),
    ];
    loops.forEach((loop) => loop.start());
    return () => loops.forEach((loop) => loop.stop());
  }, [speaking, bob, tilt, jaw]);

  const headStyle = {
    transform: [
      { translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.07] }) },
      { translateY: nod.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.045] }) },
      { rotate: tilt.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] }) },
    ],
  };
  const bodyWidth = size * 0.66;

  return (
    <View style={{ width: size, alignItems: 'center' }}>
      <Animated.View style={[{ width: size, height: size, zIndex: 2 }, headStyle]}>
        <Image source={head} style={{ width: size, height: size }} resizeMode="contain" />
        {mouth && (
          <Animated.View
            style={[
              styles.mouth,
              {
                left: (mouth.x - mouth.width / 2) * size,
                top: mouth.y * size,
                width: mouth.width * size,
                height: size * 0.022,
                borderRadius: size * 0.02,
                transform: [
                  { scaleY: jaw.interpolate({ inputRange: [0, 1], outputRange: [1, 4.5] }) },
                ],
              },
            ]}
          />
        )}
        {pixelMouth && <PixelMouth {...pixelMouth} size={size} speaking={speaking} />}
      </Animated.View>
      {/* Buste : épaules arrondies, sous le menton */}
      <View
        style={{
          width: bodyWidth,
          height: size * 0.42,
          marginTop: -size * 0.14,
          borderTopLeftRadius: bodyWidth * 0.42,
          borderTopRightRadius: bodyWidth * 0.42,
          backgroundColor: bodyColor,
        }}
      />
    </View>
  );
}

// Ouvertures successives de la bouche en pixels (nombre de lignes),
// irrégulières pour suivre à peu près une parole
const PIXEL_MOUTH_FRAMES = [2, 1, 2, 2, 1, 2, 1, 1, 2, 1];
const PIXEL_MOUTH_STEP_MS = 120;

/**
 * Bouche en gros pixels sur une visière : une ligne au repos, qui passe à
 * deux lignes par à-coups quand le personnage parle.
 */
function PixelMouth({ x, y, pixels, pixel, color, size, speaking }) {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    if (!speaking) {
      setFrame(0);
      return undefined;
    }
    let k = 0;
    const id = setInterval(() => {
      k += 1;
      setFrame(k);
    }, PIXEL_MOUTH_STEP_MS);
    return () => clearInterval(id);
  }, [speaking]);

  const rows = speaking ? PIXEL_MOUTH_FRAMES[frame % PIXEL_MOUTH_FRAMES.length] : 1;
  const side = Math.round(pixel * size);
  const gap = Math.max(1, Math.round(side * 0.15)); // joints entre pixels, façon LED
  const width = pixels * side + (pixels - 1) * gap;

  return (
    <View
      style={{
        position: 'absolute',
        left: x * size - width / 2,
        top: y * size - side / 2, // la première ligne reste en place
        gap,
      }}
    >
      {Array.from({ length: rows }, (_, r) => (
        <View key={r} style={{ flexDirection: 'row', gap }}>
          {Array.from({ length: pixels }, (__, c) => (
            <View key={c} style={{ width: side, height: side, backgroundColor: color }} />
          ))}
        </View>
      ))}
    </View>
  );
}

/**
 * Vinyle vu de dessus, qui tourne tant que `spinning` est vrai. Son
 * étiquette centrale reprend la pochette du disque.
 */
export function Vinyl({ size, label, spinning }) {
  const rotation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!spinning) return undefined;
    rotation.setValue(0);
    const loop = Animated.loop(
      Animated.timing(rotation, {
        toValue: 1,
        duration: 1800, // 33 tours, à peu près
        easing: Easing.linear,
        useNativeDriver: USE_NATIVE_DRIVER,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spinning, rotation]);

  const labelSize = size * 0.38;
  const spin = rotation.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  return (
    <Animated.View
      style={[
        styles.vinyl,
        { width: size, height: size, borderRadius: size / 2, transform: [{ rotate: spin }] },
      ]}
    >
      {/* Sillons */}
      {[0.9, 0.78, 0.64].map((ratio) => (
        <View
          key={ratio}
          style={[
            styles.groove,
            { width: size * ratio, height: size * ratio, borderRadius: (size * ratio) / 2 },
          ]}
        />
      ))}
      {label ? (
        <Image
          source={label}
          style={{ width: labelSize, height: labelSize, borderRadius: labelSize / 2 }}
        />
      ) : null}
      <View style={styles.hole} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mouth: {
    position: 'absolute',
    backgroundColor: '#000000',
  },
  vinyl: {
    backgroundColor: '#111114',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.45)',
  },
  groove: {
    position: 'absolute',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  hole: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#111114',
  },
});
