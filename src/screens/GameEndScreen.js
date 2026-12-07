// src/screens/GameEndScreen.js

import { getAllRounds, getQuestionResults } from '@/src/data/roundResultsStore';
import { getRoundQuestions } from '@/src/lib/rounds';
import {
  computeScoreForPlayer
} from '@/src/lib/checkAnswer';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { FadeInText } from '../components/FadeInText';
import { ScoreGauges } from '../components/ScoreGauges';
import { ScreenContainer } from '../components/ScreenContainer';
import { MAX_POINTS_PER_QUESTION } from '../config/gameConfig';
import { usePlayers } from '../context/PlayersContext';
import { useT } from '../i18n';
import { theme } from '../theme/theme';
import { Podium } from '../components/Podium';
import {
  getPodiumSlots,
  getWinners,
  formatSoloScore,
  getWinnersTitle,
  rankPlayers,
} from '../lib/ranking';

const PODIUM_CARD_WIDTH = 320;
const PODIUM_WIDTH = PODIUM_CARD_WIDTH - 32;

/**
 * Props :
 *  - onBackToMenu()
 *  - onPlayAgain()? : bouton "Play again" (hôte en ligne)
 *  - players?, scores? : fournis par le mode en ligne ({ [playerId]: points }).
 *    Absents → joueurs et réponses de la partie locale.
 *  - maxScore? : score max possible sur la partie (jauge pleine). Absent →
 *    calculé d'après les manches locales.
 *
 * Comme en fin de stage, les scores se révèlent en jauges ; à la fin, le
 * podium sort du sol, le titre du gagnant s'affiche et les confettis tombent.
 */
export function GameEndScreen({
  onBackToMenu,
  onPlayAgain,
  players: playersProp,
  scores: scoresProp,
  maxScore: maxScoreProp,
}) {
  const t = useT();
  const { players: localPlayers } = usePlayers();
  const players = playersProp ?? localPlayers;
  const scores = scoresProp ?? computeLocalGameScores(players);
  const maxScore = maxScoreProp ?? computeLocalMaxScore();
  const [revealed, setRevealed] = useState(false);

  // Classement avec égalités (1, 1, 2…) et podium correspondant
  const orderedPlayersWithRank = rankPlayers(players, scores);
  const podiumSlots = getPodiumSlots(orderedPlayersWithRank);
  // En solo, pas de gagnant : on annonce simplement le score
  const titleLabel =
    players.length === 1
      ? formatSoloScore(orderedPlayersWithRank[0]?.total ?? 0)
      : getWinnersTitle(getWinners(orderedPlayersWithRank), t('ranking.theGame')) ??
        t('gameEnd.results');

  // Le podium sort du sol une fois les jauges remplies
  const podiumReveal = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!revealed) return;
    Animated.timing(podiumReveal, {
      toValue: 1,
      duration: 1600,
      easing: Easing.out(Easing.quad),
      useNativeDriver: false,
    }).start();
  }, [revealed, podiumReveal]);

  return (
    <View style={styles.root}>
      <ScreenContainer scroll style={styles.container} contentStyle={styles.content}>
        {/* Podium (gère les égalités) */}
        <View style={styles.podiumCard}>
          <Podium slots={podiumSlots} width={PODIUM_WIDTH} reveal={podiumReveal} />
          {/* En attendant le podium : un trophée discret */}
          <Animated.Text
            style={[
              styles.trophy,
              {
                opacity: podiumReveal.interpolate({
                  inputRange: [0, 0.2],
                  outputRange: [0.35, 0],
                  extrapolate: 'clamp',
                }),
              },
            ]}
            pointerEvents="none"
          >
            🏆
          </Animated.Text>
        </View>

        {/* Titre */}
        {revealed ? (
          <FadeInText style={[theme.typography.headingSm, styles.title]}>
            {titleLabel}
          </FadeInText>
        ) : (
          <Text style={[theme.typography.headingSm, styles.title]}>
            {t('gameEnd.finalScores')}
          </Text>
        )}

        {/* Jauges des joueurs */}
        <View style={styles.card}>
          <ScoreGauges
            players={players}
            scores={scores}
            maxScore={maxScore}
            colors={{
              bar: theme.colors.rouge[500],
              track: theme.colors.rouge[200],
              text: theme.colors.rouge[700],
              separator: theme.colors.rouge[200],
            }}
            onFinished={() => setRevealed(true)}
          />
        </View>

        <View style={styles.grow} />

        {/* Bouton retour menu */}
        <View style={styles.footer}>
          {onPlayAgain && (
            <Button
              variant="solid"
              tone="green"
              size="lg"
              title={t('gameEnd.playAgain')}
              onPress={onPlayAgain}
              style={styles.playAgainButton}
            />
          )}
          <Button
            variant="light"
            tone="rouge"
            size="lg"
            title={t('common.backToMenu')}
            onPress={onBackToMenu}
          />
        </View>
      </ScreenContainer>

      <Confetti run={revealed} />
    </View>
  );
}

export default GameEndScreen;

// Score max possible sur toutes les manches de la partie locale
function computeLocalMaxScore() {
  return (
    getAllRounds().reduce((sum, round) => sum + (round.questionIds?.length ?? 0), 0) *
    MAX_POINTS_PER_QUESTION
  );
}

// Total de chaque joueur sur toutes les manches de la partie locale
function computeLocalGameScores(players) {
  const scores = {};
  players.forEach((p) => {
    scores[p.id] = 0;
  });

  getAllRounds().forEach((round) => {
    getRoundQuestions(round).forEach((q) => {
      const answersByPlayer = getQuestionResults(round.id, q.id);
      if (!answersByPlayer) return;
      players.forEach((p) => {
        scores[p.id] += computeScoreForPlayer(answersByPlayer[p.id], q);
      });
    });
  });

  return scores;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  podiumCard: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 16,
    width: PODIUM_CARD_WIDTH,
    alignSelf: 'center',
    overflow: 'hidden',
  },
  trophy: {
    position: 'absolute',
    alignSelf: 'center',
    top: '35%',
    fontSize: 56,
  },
  title: {
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginBottom: 16,
  },
  card: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  grow: {
    flexGrow: 1,
  },
  footer: {
    paddingTop: 16,
    alignItems: 'center',
  },
  playAgainButton: {
    marginBottom: 12,
  },
});
