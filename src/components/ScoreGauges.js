// src/components/ScoreGauges.js
//
// Scores de fin de stage / de partie, révélés en trois temps :
//  1. chaque joueur a une jauge qui se remplit, toutes à la même vitesse :
//     elles s'arrêtent plus ou moins tôt selon le score (le compteur suit) ;
//  2. une fois toutes remplies, les joueurs glissent à leur place dans le
//     classement ;
//  3. les rangs s'affichent et onFinished() est appelé (confettis, titre…).

import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { AVATARS } from '../data/avatars';
import { USE_NATIVE_DRIVER } from '../lib/motion';
import { rankPlayers } from '../lib/ranking';
import { theme } from '../theme/theme';

export const GAUGE_ROW_HEIGHT = 60;
const GOLD = '#FDCD09';
const GOLD_SHADE = '#BC9800';

function getAvatarSource(avatarId) {
  return AVATARS.find((a) => a.id === avatarId)?.source ?? null;
}

/**
 * Props :
 *  - players : joueurs dans l'ordre de départ (ordre de la partie)
 *  - scores : { [playerId]: points }
 *  - maxScore : score maximum possible (jauge pleine) ; au moins le
 *    meilleur score
 *  - colors : { bar, track, text, separator }
 *  - onFinished() : animation terminée
 *  - startDelay? : attente avant de commencer (ms)
 *  - solo? : un seul joueur : score affiché en note (« 8/10 »), sans
 *    rang ni couronne
 * Les joueurs et scores sont figés au premier affichage : en ligne, la
 * salle peut changer pendant l'animation (présence…).
 */
export function ScoreGauges({
  players,
  scores,
  maxScore,
  colors,
  onFinished,
  startDelay = 500,
  solo = false,
}) {
  const [data] = useState(() => {
    const ranked = rankPlayers(players, scores);
    const rows = players.map((p, start) => {
      const end = ranked.findIndex((r) => r.id === p.id);
      return { ...ranked[end], start, end };
    });
    const top = ranked[0]?.total ?? 0;
    return { rows, top, scale: Math.max(maxScore ?? 0, top, 1) };
  });
  const { rows, top, scale } = data;

  const fill = useRef(new Animated.Value(0)).current;
  const positions = useRef(
    Object.fromEntries(rows.map((r) => [r.id, new Animated.Value(r.start * GAUGE_ROW_HEIGHT)]))
  ).current;
  const [phase, setPhase] = useState('filling');
  const [count, setCount] = useState(0);
  const [trackWidth, setTrackWidth] = useState(0);
  const onFinishedRef = useRef(onFinished);
  onFinishedRef.current = onFinished;

  // Compteur : suit la jauge, point par point
  useEffect(() => {
    let last = 0;
    const id = fill.addListener(({ value }) => {
      const v = Math.floor(value + 1e-6);
      if (v !== last) {
        last = v;
        setCount(v);
      }
    });
    return () => fill.removeListener(id);
  }, [fill]);

  useEffect(() => {
    // Toutes les jauges avancent à la même vitesse : la plus longue
    // (meilleur score) dure jusqu'à ~3 s.
    const fillDuration = top > 0 ? 600 + 2400 * (top / scale) : 300;
    const sort = Animated.parallel(
      rows.map((r) =>
        Animated.spring(positions[r.id], {
          toValue: r.end * GAUGE_ROW_HEIGHT,
          friction: 7,
          tension: 60,
          useNativeDriver: USE_NATIVE_DRIVER,
        })
      )
    );
    const anim = Animated.sequence([
      Animated.delay(startDelay),
      Animated.timing(fill, {
        toValue: top,
        duration: fillDuration,
        easing: Easing.linear,
        useNativeDriver: false,
      }),
    ]);

    let cancelled = false;
    let timer = null;
    anim.start(({ finished }) => {
      if (!finished || cancelled) return;
      setPhase('sorting');
      timer = setTimeout(() => {
        sort.start(() => {
          if (cancelled) return;
          setPhase('done');
          onFinishedRef.current?.();
        });
      }, 350);
    });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      anim.stop();
      sort.stop();
    };
    // Une seule fois, au premier affichage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const done = phase === 'done';

  return (
    <View style={{ height: rows.length * GAUGE_ROW_HEIGHT }}>
      {rows.map((row, index) => {
        const avatarSource = getAvatarSource(row.avatarId);
        const shown = phase === 'filling' ? Math.min(count, row.total) : row.total;
        const filled = shown >= row.total && (row.total > 0 || phase !== 'filling');
        const isWinner = !solo && done && row.rank === 1 && row.total > 0;
        const barWidth = fill.interpolate({
          inputRange: [0, Math.max(row.total, 0.001)],
          outputRange: [0, (trackWidth * row.total) / scale],
          extrapolate: 'clamp',
        });

        return (
          <Animated.View
            key={row.id}
            style={[
              styles.row,
              { transform: [{ translateY: positions[row.id] }] },
              row.isConnected === false && styles.offline,
            ]}
          >
            {!solo && (
              <Text style={[styles.rank, { color: colors.text, opacity: done ? 1 : 0 }]}>
                {row.rank}
              </Text>
            )}
            {avatarSource ? (
              <Image source={avatarSource} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]} />
            )}
            <View style={styles.middle}>
              <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
                {row.name}
                {isWinner ? '  👑' : ''}
              </Text>
              <View
                style={[styles.track, { backgroundColor: colors.track }]}
                onLayout={
                  index === 0
                    ? (e) => setTrackWidth(e.nativeEvent.layout.width)
                    : undefined
                }
              >
                <Animated.View
                  style={[
                    styles.bar,
                    {
                      width: barWidth,
                      backgroundColor: isWinner ? GOLD : colors.bar,
                      boxShadow: isWinner ? `0px -3px 0px ${GOLD_SHADE} inset` : undefined,
                    },
                  ]}
                />
              </View>
            </View>
            <Text
              style={[
                styles.score,
                { color: colors.text },
                filled && styles.scoreFilled,
                solo && styles.scoreWithMax,
              ]}
            >
              {shown}
              {solo && <Text style={styles.scoreMax}>/{maxScore}</Text>}
            </Text>
            {(phase === 'filling' ? row.start : row.end) < rows.length - 1 && (
              <View style={[styles.separator, { backgroundColor: colors.separator }]} />
            )}
          </Animated.View>
        );
      })}
    </View>
  );
}

export default ScoreGauges;

const styles = StyleSheet.create({
  row: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    height: GAUGE_ROW_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
  },
  offline: {
    opacity: 0.45,
  },
  rank: {
    ...theme.typography.headingSm,
    width: 26,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 10,
    marginRight: 10,
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    backgroundColor: theme.colors.gray[200],
  },
  middle: {
    flex: 1,
    minWidth: 0,
  },
  name: {
    ...theme.typography.bodyMd,
    marginBottom: 3,
  },
  track: {
    height: 14,
    borderRadius: 7,
    overflow: 'hidden',
  },
  bar: {
    height: '100%',
    borderRadius: 7,
  },
  score: {
    ...theme.typography.headingSm,
    width: 48,
    textAlign: 'right',
    fontVariant: ['tabular-nums'],
    opacity: 0.6,
  },
  scoreFilled: {
    opacity: 1,
  },
  scoreWithMax: {
    width: undefined,
    minWidth: 48,
  },
  scoreMax: {
    ...theme.typography.bodyMd,
  },
  // Séparateur dessiné sous chaque ligne (les lignes bougent)
  separator: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 2,
  },
});
