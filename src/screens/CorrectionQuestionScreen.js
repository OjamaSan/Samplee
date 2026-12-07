// src/screens/CorrectionQuestionScreen.js

import { getAnswerResult } from '@/src/lib/checkAnswer';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { CorrectionNav } from '../components/CorrectionNav';
import { AnswerChecks, PointsBadge } from '../components/PointsBadge';
import {
  getRevealAt,
  usePlayStartTime,
  useRevealSeconds,
} from '../components/RevealCountdown';
import { SamplePlayButton } from '../components/SamplePlayButton';
import { SampleTweaks } from '../components/SampleTweaks';
import { StreakFlame } from '../components/StreakFlame';
import { nextStreak } from '../lib/streaks';
import {
  useAutoPlayOnce,
  usePlaybackProgress,
  useSamplePlayer,
} from '../lib/samplePlayback';
import { ScreenContainer } from '../components/ScreenContainer';
import { AlsoAccepted } from '../components/AlsoAccepted';
import { TrackHeader } from '../components/TrackHeader';
import { Spacer, TwoColumns } from '../components/TwoColumns';
import { useLayout } from '../lib/useLayout';
import { usePlayers } from '../context/PlayersContext';
import { AVATARS } from '../data/avatars';
import { getCorrectionLabel } from '../lib/borrowType';
import { useT } from '../i18n';
import { getStageTheme } from '../theme/stageTheme';
import { theme } from '../theme/theme';

// ---------- utils avatars ----------
function getAvatarSource(avatarId) {
  if (!avatarId) return null;
  const avatar = AVATARS.find((a) => a.id === avatarId);
  return avatar?.source ?? null;
}

/**
 * Props:
 *  - stageId : stage joué (couleurs de l'écran)
 *  - question : {
 *      id, title, coverSource,
 *      answerTitle, answerCoverSource,
 *      correctionAudioSource, correctionSteps, correctAnswer
 *    }
 *  - answersByPlayer: { [playerId]: { artist: string, song: string } }
 *  - streaksBefore? : { [playerId]: bonnes réponses d'affilée avant cette
 *    question } (voir lib/streaks)
 *  - onNext: () => void
 */
export function CorrectionQuestionScreen({
  stageId,
  question,
  answersByPlayer,
  streaksBefore = {},
  onNext,
  nextLabel,
}) {
  const t = useT();
  const { players } = usePlayers();
  const { isWide } = useLayout();

  // thème du stage
  const stageTheme = getStageTheme(stageId);
  const tone = stageTheme.family;

  // audio de correction
  const correction = useSamplePlayer(question.correctionAudioSource);
  const { status } = correction;
  const correctionProgress = usePlaybackProgress({
    playing: correction.isPlaying,
    duration: correction.duration,
  });

  // L'audio de correction démarre tout seul en arrivant sur l'écran
  useAutoPlayOnce(correction);
  const playStartedAt = usePlayStartTime(correction.isPlaying);

  // "Listen again" dès que l'audio a vraiment joué (si la lecture
  // automatique est refusée, le bouton garde "Reveal answer")
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  useEffect(() => {
    if (correction.isPlaying) setHasPlayedOnce(true);
  }, [correction.isPlaying]);
  // Pas encore d'audio de correction : la réponse est révélée d'emblée
  // (comme en ligne), sans bouton de lecture
  const hasCorrectionAudio = !!question.correctionAudioSource;
  const [hasRevealed, setHasRevealed] = useState(!hasCorrectionAudio);
  const [infoText, setInfoText] = useState('');

  // Les étapes (bpm / pitch / reveal) suivent la position réelle de l'audio :
  // si on coupe puis relance, elles se rejouent au bon moment, et le reveal
  // ne peut plus être "perdu" en arrêtant l'audio trop tôt.
  const steps = question.correctionSteps;
  useEffect(() => {
    if (!steps?.length) return;
    if (!status.playing && !status.didJustFinish) return;

    const t = status.currentTime;
    const reached = steps.filter((s) => s.at <= t);

    const lastText = [...reached].reverse().find((s) => s.text);
    setInfoText(lastText?.text ?? '');

    if (reached.some((s) => s.reveal) || status.didJustFinish) {
      setHasRevealed(true);
    }
  }, [status.currentTime, status.playing, status.didJustFinish, steps]);

  // titre + cover affichés (sample ou réponse selon reveal)
  const isRevealed = hasRevealed;
  const topTitle = isRevealed ? question.answerTitle : question.title;
  const topCoverSource = isRevealed
    ? question.answerCoverSource
    : question.coverSource;

  // score + détail artiste/titre, calculés sur la même réponse acceptée
  const scoresByPlayer = useMemo(() => {
    const result = {};
    players.forEach((p) => {
      const ans = answersByPlayer?.[p.id] || { artist: '', song: '' };
      result[p.id] = getAnswerResult(ans, question);
    });
    return result;
  }, [players, answersByPlayer, question]);

  const handleRevealOrListen = () => {
    correction.play();
  };

  const buttonLabel = t(hasPlayedOnce ? 'correction.listenAgain' : 'correction.revealAnswer');

  // Compte à rebours affiché sur "Next question" tant qu'il est désactivé
  const revealSeconds = useRevealSeconds({
    startedAt: playStartedAt,
    revealAt: getRevealAt(question, correction.duration),
    revealed: isRevealed,
  });

  // "Show answer now" : réponse et points tout de suite. L'audio continue,
  // l'hôte peut le couper ou passer à la suite.
  const handleRevealNow = () => {
    setHasRevealed(true);
  };

  const handleNext = () => {
    correction.stop();
    onNext?.();
  };

  // ----- rendu liste joueurs -----
  // Après la révélation, chaque joueur voit sa réponse à côté de son nom
  // (comme en ligne) : plus besoin d'ouvrir un détail joueur par joueur.

  const renderPlayersList = () => {
    return (
      <View
        style={[
          styles.playersCard,
          { backgroundColor: stageTheme.cardBackground },
        ]}
      >
        {players.map((player, index) => {
          const avatarSource = getAvatarSource(player.avatarId);
          const scoreInfo = scoresByPlayer[player.id];
          const before = streaksBefore[player.id] ?? 0;
          const streak = isRevealed ? nextStreak(before, scoreInfo.score) : before;
          const answer = answersByPlayer?.[player.id];

          return (
            <View key={player.id}>
              <View style={styles.playerRow}>
                <View style={styles.playerInfo}>
                  {avatarSource ? (
                    <Image source={avatarSource} style={styles.avatarImage} />
                  ) : (
                    <View style={styles.avatarPlaceholder} />
                  )}
                  <View style={styles.playerTexts}>
                    <View style={styles.nameRow}>
                      <Text
                        style={[
                          styles.playerName,
                          { color: stageTheme.cardText },
                        ]}
                        numberOfLines={1}
                      >
                        {player.name}
                      </Text>
                      <StreakFlame streak={streak} />
                    </View>
                    {isRevealed && (
                      <AnswerChecks result={scoreInfo} color={stageTheme.cardText} />
                    )}
                  </View>
                </View>

                <View style={styles.rightZone}>
                  {isRevealed && (
                    <Text
                      style={[styles.answerText, { color: stageTheme.cardText }]}
                      numberOfLines={2}
                    >
                      {formatAnswer(answer, t)}
                    </Text>
                  )}
                  <PointsBadge
                    score={isRevealed ? scoreInfo.score : null}
                    palette={stageTheme.palette}
                    delay={index * 120}
                  />
                </View>
              </View>

              {index < players.length - 1 && (
                <View
                  style={[
                    styles.playerSeparator,
                    { backgroundColor: stageTheme.palette[300] },
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>
    );
  };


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
              title={topTitle}
              coverSource={topCoverSource}
              color={stageTheme.primaryText}
              label={getCorrectionLabel(question, isRevealed)}
              renderCoverOverlay={(size) => (
                <SampleTweaks text={infoText} compact={size < 150} />
              )}
            >
              {hasCorrectionAudio && (
                <SamplePlayButton
                  tone={tone}
                  label={buttonLabel}
                  isPlaying={correction.isPlaying}
                  progress={correctionProgress}
                  onPlay={handleRevealOrListen}
                  onStop={correction.stop}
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
            {renderPlayersList()}

            <Spacer />

            <CorrectionNav
              tone={tone}
              nextLabel={nextLabel ?? t('common.nextQuestion')}
              revealed={isRevealed}
              revealSeconds={revealSeconds}
              onNext={handleNext}
              onRevealNow={handleRevealNow}
            />
          </>
        }
      />
    </ScreenContainer>
  );
}

// Réponse affichée à côté du nom : artiste puis titre, sur deux lignes
function formatAnswer(answer, t) {
  if (!answer || (!answer.artist && !answer.song)) return t('common.iDontKnow');
  return `${answer.artist || '—'}\n${answer.song || '—'}`;
}

export default CorrectionQuestionScreen;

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
  playersCard: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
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
  playerName: {
    ...theme.typography.bodyMd,
    flexShrink: 1,
  },
  playerTexts: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  playerSeparator: {
    height: 2,
    marginVertical: 8,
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
});
