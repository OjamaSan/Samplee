// src/screens/StageScoreScreen.js

import { getQuestionResults, getRound } from '@/src/data/roundResultsStore';
import { getRoundQuestions } from '@/src/lib/rounds';
import {
  computeScoreForPlayer
} from '@/src/lib/checkAnswer';
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { ScreenContainer } from '../components/ScreenContainer';
import { usePlayers } from '../context/PlayersContext';
import { AVATARS } from '../data/avatars';
import { STAGES } from '../data/stages';
import { getStageTheme } from '../theme/stageTheme';
import { theme } from '../theme/theme';
import {
  formatSoloScore,
  getWinners,
  getWinnersTitle,
  rankPlayers,
} from '../lib/ranking';
import { useLayout } from '../lib/useLayout';

// ------- utils avatar -------

function getAvatarSource(avatarId) {
  if (!avatarId) return null;
  const avatar = AVATARS.find((a) => a.id === avatarId);
  return avatar?.source ?? null;
}

/**
 * Props :
 *  - stageId : stage joué (titre, couleurs)
 *  - roundId : manche locale dont on affiche les scores (absent en ligne)
 *  - onNextStage()
 *  - onEndGame()
 *  - players?, scores? : fournis par le mode en ligne ({ [playerId]: points }).
 *    Absents → joueurs et réponses de la partie locale.
 *  - waitingText? : affiché à la place des boutons quand ils sont absents
 *    (joueur en ligne qui n'est pas l'hôte)
 */
export function StageScoreScreen({
  stageId,
  roundId,
  onNextStage,
  onEndGame,
  players: playersProp,
  scores: scoresProp,
  waitingText = 'Waiting for the host…',
}) {
  const { players: localPlayers } = usePlayers();
  const { isWide } = useLayout();
  const players = playersProp ?? localPlayers;

  const stage = STAGES.find((s) => s.id === stageId);
  const stageLabel = stage ? stage.title : stageId;

  const stageTheme = getStageTheme(stageId);
  const tone = stageTheme.family;

  const scores = scoresProp ?? computeLocalRoundScores(roundId, players);

  // Classement avec égalités (1, 1, 2…) : plusieurs gagnants possibles
  const orderedPlayersWithTotal = rankPlayers(players, scores);
  const winnersTitle =
    players.length === 1
      ? formatSoloScore(orderedPlayersWithTotal[0]?.total ?? 0)
      : getWinnersTitle(getWinners(orderedPlayersWithTotal), 'this stage');

  if (!stage) {
    return (
      <ScreenContainer
        style={[
          styles.container,
          { backgroundColor: stageTheme.background },
        ]}
      >
        <Text
          style={[
            styles.title,
            { color: stageTheme.primaryText },
          ]}
        >
          Unknown stage: {stageId}
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer
      style={[
        styles.container,
        { backgroundColor: stageTheme.background },
      ]}
      contentStyle={isWide && styles.contentWide}
    >
      {/* Titre : "X wins this stage", "X and Y win this stage"… */}
      {winnersTitle ? (
        <Text
          style={[
            theme.typography.headingSm,
            styles.title,
            { color: stageTheme.primaryText },
          ]}
        >
          {winnersTitle}
        </Text>
      ) : (
        <Text
          style={[
            theme.typography.headingSm,
            styles.title,
            { color: stageTheme.primaryText },
          ]}
        >
          {stageLabel}
        </Text>
      )}

      {/* Carte scores */}
      <View
        style={[
          styles.card,
          // Sur mobile la carte occupe la hauteur disponible ; sur grand
          // écran elle garde sa taille et l'ensemble est centré.
          !isWide && styles.cardFill,
          { backgroundColor: stageTheme.cardBackground },
        ]}
      >
        {orderedPlayersWithTotal.map((player, index) => {
          const avatarSource = getAvatarSource(player.avatarId);
          return (
            <View key={player.id}>
              <View
                style={[
                  styles.playerRow,
                  player.isConnected === false && styles.offlineRow,
                ]}
              >
                <Text style={[styles.rankText, { color: stageTheme.cardText }]}>
                  {player.rank}
                </Text>
                <View style={styles.playerInfo}>
                  {avatarSource ? (
                    <Image source={avatarSource} style={styles.avatarImage} />
                  ) : (
                    <View style={styles.avatarPlaceholder} />
                  )}
                  <View style={styles.playerTexts}>
                    <Text
                      style={[
                        styles.playerName,
                        { color: stageTheme.cardText },
                      ]}
                      numberOfLines={1}
                    >
                      {player.name}
                    </Text>
                    {player.isConnected === false && (
                      <Text
                        style={[
                          styles.offlineText,
                          { color: stageTheme.cardText },
                        ]}
                      >
                        offline
                      </Text>
                    )}
                  </View>
                </View>

                <View
                  style={[
                    styles.scoreBadge,
                    { backgroundColor: stageTheme.palette[700] },
                  ]}
                >
                  <Text
                    style={[
                      styles.scoreText,
                      { color: stageTheme.cardBackground },
                    ]}
                  >
                    {player.total}
                  </Text>
                </View>
              </View>

              {index < orderedPlayersWithTotal.length - 1 && (
                <View
                  style={[
                    styles.separator,
                    { backgroundColor: stageTheme.palette[300] },
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>

      {/* Boutons bas de page */}
      {!onNextStage && !onEndGame ? (
        <Text
          style={[
            theme.typography.bodyMd,
            styles.waitingText,
            { color: stageTheme.primaryText },
          ]}
        >
          {waitingText}
        </Text>
      ) : (
      <View style={styles.footer}>
        <View style={styles.footerButtonWrapper}>
          <Button
            variant="light"
            tone={tone}
            size="sm"
            title="Next stage"
            onPress={onNextStage}
          />
        </View>
        <View style={styles.footerButtonWrapper}>
          <Button
            variant="solid"
            tone="rouge"
            size="sm"
            title="End game"
            onPress={onEndGame}
          />
        </View>
      </View>
      )}
    </ScreenContainer>
  );
}

export default StageScoreScreen;

// Scores d'une manche à partir des réponses de la partie locale
function computeLocalRoundScores(roundId, players) {
  const scores = {};
  players.forEach((p) => {
    scores[p.id] = 0;
  });

  getRoundQuestions(getRound(roundId)).forEach((q) => {
    const answersByPlayer = getQuestionResults(roundId, q.id);
    if (!answersByPlayer) return;
    players.forEach((p) => {
      scores[p.id] += computeScoreForPlayer(answersByPlayer[p.id], q);
    });
  });

  return scores;
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 24,
    flex: 1,
    justifyContent: 'space-between',
  },
  // Grand écran : l'ensemble est centré verticalement
  contentWide: {
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  cardFill: {
    flex: 1,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  rankText: {
    ...theme.typography.bodyMd,
    width: 24,
    marginRight: 4,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatarPlaceholder: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: theme.colors.gray[200],
    marginRight: 12,
  },
  avatarImage: {
    width: 40,
    height: 40,
    borderRadius: 10,
    marginRight: 12,
    resizeMode: 'cover',
  },
  playerTexts: {
    flex: 1,
  },
  playerName: {
    ...theme.typography.bodyMd,
  },
  offlineRow: {
    opacity: 0.45,
  },
  offlineText: {
    ...theme.typography.bodySmCondensed,
    opacity: 0.8,
  },
  scoreBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreText: {
    ...theme.typography.bodyMd,
  },
  separator: {
    height: 2,
    marginVertical: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  waitingText: {
    textAlign: 'center',
    marginTop: 16,
  },
  footerButtonWrapper: {
    flex: 1,
    marginHorizontal: 4,
  },
});
