// src/screens/CorrectionQuestionScreen.js

import { getAnswerResult } from '@/src/lib/checkAnswer';
import React, { useEffect, useMemo, useState } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../components/Button';
import { SamplePlayButton } from '../components/SamplePlayButton';
import {
  useAutoPlayOnce,
  usePlaybackProgress,
  useSamplePlayer,
} from '../lib/samplePlayback';
import { ScreenContainer } from '../components/ScreenContainer';
import { TrackHeader } from '../components/TrackHeader';
import { Spacer, TwoColumns } from '../components/TwoColumns';
import { useLayout } from '../lib/useLayout';
import { usePlayers } from '../context/PlayersContext';
import { AVATARS } from '../data/avatars';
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
 *  - onNext: () => void
 */
export function CorrectionQuestionScreen({
  stageId,
  question,
  answersByPlayer,
  onNext,
  nextLabel = 'Next question',
}) {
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

  // "Listen again" dès que l'audio a vraiment joué (si la lecture
  // automatique est refusée, le bouton garde "Reveal answer")
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  useEffect(() => {
    if (correction.isPlaying) setHasPlayedOnce(true);
  }, [correction.isPlaying]);
  const [hasRevealed, setHasRevealed] = useState(false);
  const [infoText, setInfoText] = useState('');

  // mode liste / détail joueur
  const [activePlayerId, setActivePlayerId] = useState(null);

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

  const buttonLabel = hasPlayedOnce ? 'Listen again' : 'Reveal answer';

  const handleNext = () => {
    correction.stop();
    onNext?.();
  };

  // ----- rendu liste joueurs -----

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
          const scoreLabel = `+${scoreInfo.score}`;

          return (
            <View key={player.id}>
              <View style={styles.playerRow}>
                <View style={styles.playerInfo}>
                  {avatarSource ? (
                    <Image source={avatarSource} style={styles.avatarImage} />
                  ) : (
                    <View style={styles.avatarPlaceholder} />
                  )}
                  <Text
                    style={[
                      styles.playerName,
                      { color: stageTheme.cardText },
                    ]}
                  >
                    {player.name}
                  </Text>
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
                    {scoreLabel}
                  </Text>
                </View>

                <TouchableOpacity
                  style={[
                    styles.eyeButton,
                    { backgroundColor: stageTheme.palette[500] },
                  ]}
                  onPress={() => setActivePlayerId(player.id)}
                >
                  <Text style={styles.eyeIcon}>👁️</Text>
                </TouchableOpacity>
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

  const renderPlayerDetail = () => {
    const player = players.find((p) => p.id === activePlayerId);
    if (!player) return null;

    const avatarSource = getAvatarSource(player.avatarId);
    const ans = answersByPlayer?.[player.id] || { artist: '', song: '' };
    const scoreInfo = scoresByPlayer[player.id];

    return (
      <View
        style={[
          styles.playersCard,
          { backgroundColor: stageTheme.cardBackground },
        ]}
      >
        <View style={styles.detailHeader}>
          {avatarSource ? (
            <Image source={avatarSource} style={styles.avatarImage} />
          ) : (
            <View style={styles.avatarPlaceholder} />
          )}
          <Text
            style={[
              styles.playerName,
              { color: stageTheme.cardText },
            ]}
          >
            {player.name}
          </Text>
        </View>

        <DetailRow
          label="Artist"
          value={ans.artist}
          ok={scoreInfo.artistOk}
          color={stageTheme.cardText}
        />
        <DetailRow
          label="Song"
          value={ans.song}
          ok={scoreInfo.songOk}
          color={stageTheme.cardText}
        />

        <View style={styles.detailFooter}>
          <Button
            variant="solid"
            tone={tone}
            size="sm"
            title="Back"
            onPress={() => setActivePlayerId(null)}
          />
        </View>
      </View>
    );
  };

  const isInDetailMode = activePlayerId != null;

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
            title={topTitle}
            coverSource={topCoverSource}
            color={stageTheme.primaryText}
            label={isRevealed ? 'Answer' : 'Original sample'}
          >
            {/* zone texte bpm/pitch (hauteur réservée : pas de saut) */}
            <Text
              style={[styles.infoText, { color: stageTheme.primaryText }]}
              numberOfLines={1}
            >
              {infoText}
            </Text>
            <SamplePlayButton
              tone={tone}
              label={buttonLabel}
              isPlaying={correction.isPlaying}
              progress={correctionProgress}
              onPlay={handleRevealOrListen}
              onStop={correction.stop}
            />
          </TrackHeader>
        }
        right={
          <>
            {isInDetailMode ? renderPlayerDetail() : renderPlayersList()}

            <Spacer />

            <Button
              variant="light"
              tone={tone}
              size="lg"
              title={nextLabel}
              onPress={handleNext}
            />
          </>
        }
      />
    </ScreenContainer>
  );
}

// Une ligne du détail : "Artist  Daft Punk  ✅ +1"
function DetailRow({ label, value, ok, color }) {
  return (
    <View style={styles.detailRow}>
      <Text style={[styles.detailLabel, { color }]}>{label}</Text>
      <Text style={[styles.detailValue, { color }]} numberOfLines={2}>
        {value || '—'}
      </Text>
      <Text style={[styles.detailResultText, { color }]}>
        {ok ? '✅ +1' : '❌ +0'}
      </Text>
    </View>
  );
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
  infoText: {
    ...theme.typography.bodyMd,
    minHeight: 22,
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
  scoreBadge: {
    width: 36,
    height: 36,
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  scoreText: {
    ...theme.typography.bodyMd,
  },
  eyeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  eyeIcon: {
    fontSize: 18,
  },
  playerSeparator: {
    height: 2,
    marginVertical: 8,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  detailLabel: {
    ...theme.typography.bodySmCondensed,
    textTransform: 'uppercase',
    opacity: 0.8,
    width: 56,
  },
  detailValue: {
    ...theme.typography.bodyMd,
    flex: 1,
    minWidth: 0,
    marginRight: 8,
  },
  detailResultText: {
    ...theme.typography.bodyMd,
  },
  detailFooter: {
    marginTop: 12,
    alignItems: 'center',
  },
});
