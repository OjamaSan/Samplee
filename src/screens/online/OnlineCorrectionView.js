// src/screens/online/OnlineCorrectionView.js
//
// Correction d'une question en mode en ligne. L'hôte joue l'audio de
// correction ; à mesure qu'il avance, il diffuse le texte (bpm / pitch…)
// et le moment de la révélation : tous les écrans se mettent à jour
// en même temps. Les points ne s'affichent qu'après la révélation.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '../../components/Button';
import { OnlinePlayerRow } from '../../components/OnlinePlayerRow';
import { SamplePlayButton } from '../../components/SamplePlayButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TrackHeader } from '../../components/TrackHeader';
import { Spacer, TwoColumns } from '../../components/TwoColumns';
import { useLayout } from '../../lib/useLayout';
import { getAnswerResult } from '../../lib/checkAnswer';
import { useAutoPlayOnce, useSamplePlayer } from '../../lib/samplePlayback';
import {
  getAnswersFor,
  getStageQuestions,
  goToNextCorrection,
  updateCorrection,
} from '../../online/roomApi';
import { useOnlinePlayback } from '../../online/useOnlinePlayback';
import { getStageTheme } from '../../theme/stageTheme';
import { theme } from '../../theme/theme';

export function OnlineCorrectionView({ code, room, uid, isHost, players, question }) {
  const stageTheme = getStageTheme(question.stageId);
  const tone = stageTheme.family;
  const { isWide } = useLayout();

  const questions = getStageQuestions(room.stageId);
  const questionNumber = (room.correctionIndex ?? 0) + 1;
  const isLast = questionNumber >= questions.length;

  const isRevealed = !!room.revealed;
  const infoText = room.correctionInfo ?? '';

  const answers = getAnswersFor(room, question.id);
  const results = useMemo(() => {
    const byPlayer = {};
    players.forEach((p) => {
      byPlayer[p.id] = getAnswerResult(answers[p.id], question);
    });
    return byPlayer;
  }, [players, answers, question]);

  const title = isRevealed ? question.answerTitle : question.title;
  const coverSource = isRevealed ? question.answerCoverSource : question.coverSource;

  // ------- Audio de correction : joué chez l'hôte -------
  const correction = useSamplePlayer(isHost ? question.correctionAudioSource : null);
  const playback = useOnlinePlayback({
    code,
    room,
    isHost,
    kind: 'correction',
    questionId: question.id,
    player: correction,
  });
  useBroadcastCorrectionSteps({ code, room, question, status: correction.status, isHost });

  // "Listen again" dès que l'audio a vraiment joué
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  useEffect(() => {
    if (correction.isPlaying) setHasPlayedOnce(true);
  }, [correction.isPlaying]);

  const handlePlay = () => {
    // Pas d'audio de correction : on révèle directement
    if (!question.correctionAudioSource) {
      updateCorrection(code, { revealed: true }).catch(() => {});
      return;
    }
    correction.play();
  };

  // Chez l'hôte, la correction démarre toute seule en arrivant sur l'écran
  // (une seule action pour passer de la question à la correction).
  // Pas si elle est déjà révélée (ex. l'hôte recharge la page).
  const autoStart = isHost && !isRevealed;
  useAutoPlayOnce(correction, autoStart);
  const noAudioRevealedRef = useRef(false);
  useEffect(() => {
    if (!autoStart || question.correctionAudioSource || noAudioRevealedRef.current) return;
    noAudioRevealedRef.current = true;
    updateCorrection(code, { revealed: true }).catch(() => {});
  }, [autoStart, question.correctionAudioSource, code]);

  const playLabel = !isHost
    ? 'Waiting host'
    : hasPlayedOnce
      ? 'Listen again'
      : 'Reveal answer';

  const [advancing, setAdvancing] = useState(false);
  const handleNext = async () => {
    setAdvancing(true);
    correction.stop();
    try {
      await goToNextCorrection(code, room);
    } finally {
      setAdvancing(false);
    }
  };

  // Joueurs : réponses et points (après révélation)
  const playersCard = (
    <View style={[styles.card, { backgroundColor: stageTheme.cardBackground }]}>
      {players.map((player, index) => {
        const result = results[player.id];
        return (
          <View key={player.id}>
            <OnlinePlayerRow
              player={player}
              isMe={player.id === uid}
              textColor={stageTheme.cardText}
              avatarSize={40}
              right={
                <View style={styles.rightZone}>
                  {isRevealed && (
                    <Text
                      style={[styles.answerText, { color: stageTheme.cardText }]}
                      numberOfLines={2}
                    >
                      {formatAnswerWithResult(answers[player.id], result)}
                    </Text>
                  )}
                  <View
                    style={[
                      styles.scoreBadge,
                      { backgroundColor: stageTheme.palette[700] },
                    ]}
                  >
                    <Text
                      style={[styles.scoreText, { color: stageTheme.cardBackground }]}
                    >
                      {isRevealed ? `+${result.score}` : '?'}
                    </Text>
                  </View>
                </View>
              }
            />
            {index < players.length - 1 && (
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
  );

  return (
    <ScreenContainer
      scroll
      wide
      style={{ backgroundColor: stageTheme.background }}
      contentStyle={[styles.content, isWide && styles.contentWide]}
    >
      <TwoColumns
        left={
          <TrackHeader
            title={title}
            coverSource={coverSource}
            color={stageTheme.primaryText}
            label={`${questionNumber}/${questions.length} · ${
              isRevealed ? 'Answer' : 'Original sample'
            }`}
          >
            {/* Texte bpm / pitch diffusé par l'hôte (hauteur réservée) */}
            <Text
              style={[styles.infoText, { color: stageTheme.primaryText }]}
              numberOfLines={1}
            >
              {infoText}
            </Text>
            <SamplePlayButton
              tone={tone}
              label={playLabel}
              isPlaying={playback.isPlaying}
              progress={playback.progress}
              onPlay={isHost ? handlePlay : undefined}
              onStop={isHost ? correction.stop : undefined}
            />
          </TrackHeader>
        }
        right={
          <>
            {playersCard}
            <Spacer />
            {isHost ? (
              <Button
                variant="light"
                tone={tone}
                size="lg"
                title={isLast ? 'See scores' : 'Next question'}
                onPress={handleNext}
                disabled={advancing}
              />
            ) : (
              isRevealed && (
                <Text style={[styles.hintText, { color: stageTheme.primaryText }]}>
                  Waiting for the host…
                </Text>
              )
            )}
          </>
        }
      />
    </ScreenContainer>
  );
}

export default OnlineCorrectionView;

function formatAnswerWithResult(answer, result) {
  if (!answer) return 'No answer';
  if (!answer.artist && !answer.song) return "I don't know";
  const artist = `${answer.artist || '—'} ${result.artistOk ? '✅' : '❌'}`;
  const song = `${answer.song || '—'} ${result.songOk ? '✅' : '❌'}`;
  return `${artist}\n${song}`;
}

/**
 * Chez l'hôte, les étapes (bpm / pitch / reveal) suivent la position réelle
 * de l'audio de correction, comme en mode local, et sont diffusées aux
 * autres joueurs.
 */
function useBroadcastCorrectionSteps({ code, room, question, status, isHost }) {
  // On garde les dernières valeurs diffusées pour n'écrire dans Firebase
  // que lorsque quelque chose change (et pas à chaque tick de l'audio).
  const sentRef = useRef({
    info: room.correctionInfo ?? '',
    revealed: !!room.revealed,
  });

  const steps = question.correctionSteps;
  useEffect(() => {
    if (!isHost) return;
    if (!status.playing && !status.didJustFinish) return;

    const t = status.currentTime;
    const reached = (steps ?? []).filter((s) => s.at <= t);
    const lastText = [...reached].reverse().find((s) => s.text);
    const info = lastText?.text ?? '';
    const shouldReveal = reached.some((s) => s.reveal) || status.didJustFinish;

    const changes = {};
    if (info !== sentRef.current.info) {
      changes.correctionInfo = info;
      sentRef.current.info = info;
    }
    if (shouldReveal && !sentRef.current.revealed) {
      changes.revealed = true;
      sentRef.current.revealed = true;
    }
    if (Object.keys(changes).length) {
      updateCorrection(code, changes).catch(() => {});
    }
  }, [isHost, status.currentTime, status.playing, status.didJustFinish, steps, code]);
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  // Grand écran : le contenu est centré verticalement
  contentWide: {
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingVertical: 32,
  },
  infoText: {
    ...theme.typography.bodyMd,
    minHeight: 22,
  },
  card: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  // Réponse du joueur (après révélation) + badge de points, à droite du nom
  rightZone: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
    maxWidth: '60%',
  },
  answerText: {
    ...theme.typography.bodySmCondensed,
    textAlign: 'right',
    flexShrink: 1,
  },
  scoreBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  scoreText: {
    ...theme.typography.bodyMd,
  },
  separator: {
    height: 2,
    marginVertical: 8,
  },
  hintText: {
    ...theme.typography.bodyMd,
    textAlign: 'center',
  },
});
