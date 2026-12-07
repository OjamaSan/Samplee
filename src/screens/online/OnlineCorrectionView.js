// src/screens/online/OnlineCorrectionView.js
//
// Correction d'une question en mode en ligne. L'audio de correction sort
// chez l'hôte (Same room) ou sur chaque appareil en même temps (Remote,
// voir useOnlinePlayback). L'hôte, à mesure que son audio avance, diffuse
// le texte (bpm / pitch…) et le moment de la révélation : tous les écrans
// se mettent à jour en même temps. Les points ne s'affichent qu'après la
// révélation.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CorrectionNav } from '../../components/CorrectionNav';
import { OnlinePlayerRow } from '../../components/OnlinePlayerRow';
import { PlaybackIndicator } from '../../components/PlaybackIndicator';
import { AlsoAccepted } from '../../components/AlsoAccepted';
import { AnswerChecks, PointsBadge } from '../../components/PointsBadge';
import {
  getRevealAt,
  RevealCountdown,
  useRevealSeconds,
} from '../../components/RevealCountdown';
import { SamplePlayButton } from '../../components/SamplePlayButton';
import { SampleTweaks } from '../../components/SampleTweaks';
import { StreakFlame } from '../../components/StreakFlame';
import { nextStreak } from '../../lib/streaks';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TrackHeader } from '../../components/TrackHeader';
import { Spacer, TwoColumns } from '../../components/TwoColumns';
import { useLayout } from '../../lib/useLayout';
import { getAnswerResult } from '../../lib/checkAnswer';
import { getCorrectionLabel } from '../../lib/borrowType';
import {
  getAnswersFor,
  getRoomRoundQuestions,
  goToNextCorrection,
  isAudioOnAllDevices,
  updateCorrection,
} from '../../online/roomApi';
import { useOnlinePlayback } from '../../online/useOnlinePlayback';
import { getStageTheme } from '../../theme/stageTheme';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

/**
 * - streaksBefore : { [uid]: bonnes réponses d'affilée avant cette question }
 */
export function OnlineCorrectionView({
  code,
  room,
  uid,
  isHost,
  players,
  question,
  streaksBefore = {},
}) {
  const t = useT();
  const stageTheme = getStageTheme(room.stageId);
  const tone = stageTheme.family;
  const { isWide } = useLayout();

  const questions = getRoomRoundQuestions(room);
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

  // ------- Audio de correction : chez l'hôte ou sur chaque appareil -------
  // Chez l'hôte, la correction démarre toute seule en arrivant sur l'écran
  // (une seule action pour passer de la question à la correction).
  // Pas si elle est déjà révélée (ex. l'hôte recharge la page).
  const autoStart = isHost && !isRevealed;
  const audioOnAll = isAudioOnAllDevices(room);
  const playback = useOnlinePlayback({
    code,
    room,
    isHost,
    kind: 'correction',
    questionId: question.id,
    source: question.correctionAudioSource,
    audioOnAll,
    autoStart,
  });
  useBroadcastCorrectionSteps({ code, room, question, status: playback.status, isHost });

  const handlePlay = () => {
    // Pas d'audio de correction : on révèle directement
    if (!question.correctionAudioSource) {
      updateCorrection(code, { revealed: true }).catch(() => {});
      return;
    }
    playback.play?.();
  };

  const noAudioRevealedRef = useRef(false);
  useEffect(() => {
    if (!autoStart || question.correctionAudioSource || noAudioRevealedRef.current) return;
    noAudioRevealedRef.current = true;
    updateCorrection(code, { revealed: true }).catch(() => {});
  }, [autoStart, question.correctionAudioSource, code]);

  const playLabel = t(
    !isHost
      ? 'common.waitingHost'
      : playback.hasPlayed
        ? audioOnAll
          ? 'playback.replayForAll'
          : 'correction.listenAgain'
        : 'correction.revealAnswer'
  );

  // Compte à rebours jusqu'à la réponse : sur "Next question" chez l'hôte,
  // en texte chez les autres joueurs
  const revealAt = getRevealAt(question, playback.duration);
  const revealSeconds = useRevealSeconds({
    startedAt: playback.startedAt,
    revealAt,
    revealed: isRevealed,
  });

  // "Show answer now" : l'hôte révèle la réponse et les points pour tout le
  // monde. L'audio continue, l'hôte peut le couper ou passer à la suite.
  const handleRevealNow = () => {
    updateCorrection(code, { revealed: true }).catch(() => {});
  };

  const [advancing, setAdvancing] = useState(false);
  const handleNext = async () => {
    setAdvancing(true);
    playback.stopLocal();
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
        const before = streaksBefore[player.id] ?? 0;
        const streak = isRevealed ? nextStreak(before, result.score) : before;
        return (
          <View key={player.id}>
            <OnlinePlayerRow
              player={player}
              isMe={player.id === uid}
              textColor={stageTheme.cardText}
              avatarSize={40}
              nameAccessory={<StreakFlame streak={streak} />}
              below={
                isRevealed && (
                  <AnswerChecks result={result} color={stageTheme.cardText} />
                )
              }
              right={
                <View style={styles.rightZone}>
                  {isRevealed && (
                    <Text
                      style={[styles.answerText, { color: stageTheme.cardText }]}
                      numberOfLines={2}
                    >
                      {formatAnswer(answers[player.id], t)}
                    </Text>
                  )}
                  <PointsBadge
                    score={isRevealed ? result.score : null}
                    palette={stageTheme.palette}
                    delay={index * 120}
                  />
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
          <View>
            <TrackHeader
              title={title}
              coverSource={coverSource}
              color={stageTheme.primaryText}
              label={t('question.position', {
                number: questionNumber,
                count: questions.length,
                label: getCorrectionLabel(question, isRevealed),
              })}
              renderCoverOverlay={(size) => (
                <SampleTweaks text={infoText} compact={size < 150} />
              )}
            >
              <SamplePlayButton
                tone={tone}
                label={playLabel}
                isPlaying={playback.isPlaying}
                progress={playback.progress}
                onPlay={isHost ? handlePlay : undefined}
                onStop={playback.stop}
              />
              {audioOnAll && (
                <PlaybackIndicator
                  playback={playback}
                  kind="correction"
                  color={stageTheme.primaryText}
                  tone={tone}
                  showWaiting={!isRevealed && !!question.correctionAudioSource}
                />
              )}
            </TrackHeader>
            {isRevealed && (
              <AlsoAccepted
                answers={question.acceptedAnswers}
                color={stageTheme.primaryText}
              />
            )}
          </View>
        }
        right={
          <>
            {playersCard}
            <Spacer />
            {isHost ? (
              <CorrectionNav
                tone={tone}
                nextLabel={t(isLast ? 'common.seeScores' : 'common.nextQuestion')}
                revealed={isRevealed}
                revealSeconds={revealSeconds}
                onNext={handleNext}
                onRevealNow={handleRevealNow}
                busy={advancing}
              />
            ) : isRevealed ? (
              <Text style={[styles.hintText, { color: stageTheme.primaryText }]}>
                {t('common.waitingForHost')}
              </Text>
            ) : (
              <View style={styles.countdownRow}>
                <RevealCountdown
                  startedAt={playback.startedAt}
                  revealAt={revealAt}
                  revealed={isRevealed}
                  color={stageTheme.primaryText}
                />
              </View>
            )}
          </>
        }
      />
    </ScreenContainer>
  );
}

export default OnlineCorrectionView;

function formatAnswer(answer, t) {
  if (!answer) return t('common.noAnswer');
  if (!answer.artist && !answer.song) return t('common.iDontKnow');
  return `${answer.artist || '—'}\n${answer.song || '—'}`;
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
    if (shouldReveal && !sentRef.current.revealed && !room.revealed) {
      changes.revealed = true;
      sentRef.current.revealed = true;
    }
    if (Object.keys(changes).length) {
      updateCorrection(code, changes).catch(() => {});
    }
  }, [isHost, status.currentTime, status.playing, status.didJustFinish, steps, code, room.revealed]);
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
  separator: {
    height: 2,
    marginVertical: 8,
  },
  countdownRow: {
    alignItems: 'center',
  },
  hintText: {
    ...theme.typography.bodyMd,
    textAlign: 'center',
  },
});
