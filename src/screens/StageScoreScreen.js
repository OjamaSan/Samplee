// src/screens/StageScoreScreen.js

import { getQuestionResults, getRound } from '@/src/data/roundResultsStore';
import { getRoundQuestions } from '@/src/lib/rounds';
import { getReplayPreview, usePlayHistory } from '@/src/lib/playHistory';
import {
  computeScoreForPlayer
} from '@/src/lib/checkAnswer';
import Ionicons from '@expo/vector-icons/Ionicons';
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../components/Button';
import { Confetti } from '../components/Confetti';
import { FadeInText } from '../components/FadeInText';
import { ScoreGauges } from '../components/ScoreGauges';
import { ScreenContainer } from '../components/ScreenContainer';
import { MAX_POINTS_PER_QUESTION } from '../config/gameConfig';
import { usePlayers } from '../context/PlayersContext';
import { getStageTitle, STAGES } from '../data/stages';
import { useT } from '../i18n';
import { getStageTheme } from '../theme/stageTheme';
import { theme } from '../theme/theme';
import {
  formatSoloScore,
  getSoloVerdict,
  getWinners,
  getWinnersTitle,
  rankPlayers,
} from '../lib/ranking';
import { useLayout } from '../lib/useLayout';

/**
 * Props :
 *  - stageId : stage joué (titre, couleurs)
 *  - roundId : manche locale dont on affiche les scores (absent en ligne)
 *  - onNextStage()
 *  - onReplay()? : relance le même stage ; le bouton annonce combien de
 *    morceaux inédits la nouvelle manche tirera (stageLength requis)
 *  - stageLength? : nombre de questions d'une manche
 *  - onEndGame() : termine la partie et affiche les résultats finaux
 *  - players?, scores? : fournis par le mode en ligne ({ [playerId]: points }).
 *    Absents → joueurs et réponses de la partie locale.
 *  - maxScore? : score max possible du stage (jauge pleine). Absent →
 *    calculé d'après la manche locale.
 *  - waitingText? : affiché à la place des boutons quand ils sont absents
 *    (joueur en ligne qui n'est pas l'hôte)
 *
 * Les scores se révèlent en jauges (voir ScoreGauges) ; à la fin, les
 * joueurs sont classés, le titre du gagnant s'affiche et les confettis
 * tombent.
 */
export function StageScoreScreen({
  stageId,
  roundId,
  onNextStage,
  onReplay,
  stageLength,
  onEndGame,
  players: playersProp,
  scores: scoresProp,
  maxScore: maxScoreProp,
  waitingText,
}) {
  const t = useT();
  const { players: localPlayers } = usePlayers();
  const { isWide } = useLayout();
  const players = playersProp ?? localPlayers;
  const [revealed, setRevealed] = useState(false);
  const history = usePlayHistory();

  const stage = STAGES.find((s) => s.id === stageId);
  const stageLabel = stage ? getStageTitle(stage) : stageId;

  const stageTheme = getStageTheme(stageId);
  const tone = stageTheme.family;

  const scores = scoresProp ?? computeLocalRoundScores(roundId, players);
  const maxScore =
    maxScoreProp ??
    (getRound(roundId)?.questionIds?.length ?? 0) * MAX_POINTS_PER_QUESTION;

  // Classement avec égalités (1, 1, 2…) : plusieurs gagnants possibles
  const orderedPlayersWithTotal = rankPlayers(players, scores);
  const isSolo = players.length === 1;
  const soloTotal = orderedPlayersWithTotal[0]?.total ?? 0;
  const soloVerdict = isSolo ? getSoloVerdict(soloTotal, maxScore) : null;
  const winnersTitle = isSolo
    ? `${formatSoloScore(soloTotal, maxScore)} ${soloVerdict.emoji}`
    : getWinnersTitle(getWinners(orderedPlayersWithTotal), t('ranking.thisStage'));

  if (!stage) {
    return (
      <ScreenContainer
        style={{ backgroundColor: stageTheme.background }}
        contentStyle={styles.content}
      >
        <Text style={[theme.typography.headingSm, styles.title, { color: stageTheme.primaryText }]}>
          {t('stageScore.unknownStage', { stage: stageId })}
        </Text>
      </ScreenContainer>
    );
  }

  const titleStyle = [
    theme.typography.headingSm,
    styles.title,
    { color: stageTheme.primaryText },
  ];

  return (
    <View style={styles.root}>
      <ScreenContainer
        scroll
        style={{ backgroundColor: stageTheme.background }}
        contentStyle={[styles.content, isWide && styles.contentWide]}
      >
        {/* Pendant l'animation : nom du stage ; ensuite : le gagnant */}
        {revealed ? (
          <FadeInText style={titleStyle}>{winnersTitle ?? stageLabel}</FadeInText>
        ) : (
          <Text style={titleStyle}>{t('stageScore.title', { stage: stageLabel })}</Text>
        )}

        <View style={[styles.card, { backgroundColor: stageTheme.cardBackground }]}>
          <ScoreGauges
            players={players}
            scores={scores}
            maxScore={maxScore}
            colors={{
              bar: stageTheme.palette[500],
              track: stageTheme.palette[200],
              text: stageTheme.cardText,
              separator: stageTheme.palette[200],
            }}
            solo={isSolo}
            onFinished={() => setRevealed(true)}
          />
        </View>

        {/* Mobile : les boutons restent en bas de l'écran */}
        {!isWide && <View style={styles.grow} />}

        {/* Boutons bas de page */}
        {!onNextStage && !onEndGame ? (
          <Text
            style={[
              theme.typography.bodyMd,
              styles.waitingText,
              { color: stageTheme.primaryText },
            ]}
          >
            {waitingText ?? t('common.waitingForHost')}
          </Text>
        ) : (
          <>
          {onReplay && (
            <View style={styles.replay}>
              <Button
                variant="light"
                tone={tone}
                size="lg"
                title={t('stageScore.replay')}
                icon={<Ionicons name="refresh" size={22} color={stageTheme.palette[700]} />}
                onPress={onReplay}
              />
              <Text style={[theme.typography.bodySmCondensed, styles.replayHint, { color: stageTheme.primaryText }]}>
                {getReplayHint(t, getReplayPreview(stageId, stageLength, history))}
              </Text>
            </View>
          )}
          <View style={styles.footer}>
            <Button
              variant="light"
              tone={tone}
              size="sm"
              title={t('stageScore.nextStage')}
              onPress={onNextStage}
              style={styles.footerButton}
            />
            <Button
              variant="solid"
              tone="rouge"
              size="sm"
              title={t('stageScore.endGame')}
              icon={<Ionicons name="trophy" size={18} color={theme.colors.rouge[100]} />}
              onPress={onEndGame}
              style={[styles.footerButton, styles.footerButtonWide]}
            />
          </View>
          </>
        )}
      </ScreenContainer>

      {/* Solo : confettis seulement si la manche est réussie */}
      <Confetti run={revealed && (!isSolo || soloVerdict.good)} />
    </View>
  );
}

export default StageScoreScreen;

// Sous le bouton Rejouer : ce que tirera la manche (voir getReplayPreview)
function getReplayHint(t, { fresh, replayed, leftAfter }) {
  if (fresh === 0) return t('stageScore.allDiscovered');
  const freshText = t('stageScore.freshTracks', { count: fresh });
  if (replayed > 0) return t('stageScore.plusReplayed', { count: replayed, fresh: freshText });
  const after = leftAfter > 0 ? t('stageScore.leftAfter', { count: leftAfter }) : t('stageScore.lastOnes');
  return `${freshText} · ${after}`;
}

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
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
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
    paddingVertical: 8,
  },
  // Les boutons se partagent la ligne ; s'ils ne tiennent pas côte à
  // côte, "End game & see results" passe dessous.
  footer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingTop: 16,
  },
  grow: {
    flexGrow: 1,
  },
  footerButton: {
    flexGrow: 1,
    flexBasis: 140,
  },
  footerButtonWide: {
    flexBasis: 260,
  },
  replay: {
    paddingTop: 16,
    gap: 8,
  },
  replayHint: {
    textAlign: 'center',
  },
  waitingText: {
    textAlign: 'center',
    paddingTop: 16,
  },
});
