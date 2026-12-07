// src/screens/SampleQuestionScreen.js

import React, { useMemo, useState, useEffect } from 'react';
import {
  Animated,
  View,
  Text,
  StyleSheet,
  Image,
  TextInput,
} from 'react-native';
import { AnswerStatusBadge } from '@/src/components/AnswerStatusBadge';
import { QuestionPrompt } from '@/src/components/QuestionPrompt';
import { useCountdown } from '@/src/lib/useCountdown';
import { useUrgentShake } from '@/src/lib/useUrgentShake';
import { StreakFlame } from '@/src/components/StreakFlame';
import { ScreenContainer } from '@/src/components/ScreenContainer';
import { TrackHeader } from '@/src/components/TrackHeader';
import { Spacer, TwoColumns } from '@/src/components/TwoColumns';
import { useLayout } from '@/src/lib/useLayout';
import { Button } from '@/src/components/Button';
import { SamplePlayButton } from '@/src/components/SamplePlayButton';
import {
  usePlaybackProgress,
  useSamplePlayedToEnd,
  useSamplePlayer,
} from '@/src/lib/samplePlayback';
import { useT } from '@/src/i18n';
import { theme } from '@/src/theme/theme';
import { usePlayers } from '@/src/context/PlayersContext';
import { AVATARS } from '@/src/data/avatars';
import { getStageTheme } from '@/src/theme/stageTheme';

// utilitaire : retrouver la source d'un avatar à partir de son id
function getAvatarSource(avatarId) {
  if (!avatarId) return null;
  const avatar = AVATARS.find((a) => a.id === avatarId);
  return avatar?.source ?? null;
}

/**
 * Props attendues :
 * - stageId : stage joué (couleurs de l'écran)
 * - question: {
 *     id: string,
 *     title: string,
 *     coverSource: ImageSource,
 *     audioSource: any,
 *   }
 * - questionNumber, questionCount : position dans la manche (1/5…)
 * - streaks? : { [playerId]: bonnes réponses d'affilée } (voir lib/streaks)
 * - onNext: ({ questionId, answersByPlayer }) => void
 */
export function SampleQuestionScreen({
  stageId,
  question,
  questionNumber,
  questionCount,
  streaks = {},
  onNext,
  nextLabel,
}) {
  const t = useT();
  const { players, settings, mode } = usePlayers();
  const { isWide } = useLayout();
  // Limite de temps en solo seulement : en One device, les joueurs
  // répondent à tour de rôle (réglage masqué, voir GameSettingsScreen)
  const timeLimit = mode === 'single' ? settings?.timeLimit ?? null : null;
  // Un seul joueur : sa saisie est ouverte d'office
  const isSolo = players.length === 1;

  // ------- THEME DU STAGE -------
  const stageTheme = getStageTheme(stageId);
  const tone = stageTheme.family; // 'turquoise', 'blue', etc.

  // ------- AUDIO : lecture depuis le début / stop -------
  const sample = useSamplePlayer(question.audioSource);
  const sampleProgress = usePlaybackProgress({
    playing: sample.isPlaying,
    duration: sample.duration,
  });

  // ------- GESTION DES REPONSES PAR JOUEUR -------

  // Structure : { [playerId]: { artist: string, song: string, hasSubmitted: boolean } }
  const [answersByPlayer, setAnswersByPlayer] = useState({});

  // Joueur actuellement en mode "input"
  const [activePlayerId, setActivePlayerId] = useState(null);

  // Brouillon de la saisie en cours : n'est validé qu'au Submit,
  // ce qui permet d'annuler sans écraser une réponse déjà donnée.
  const [draft, setDraft] = useState({ artist: '', song: '' });

  const openPlayerInput = (playerId) => {
    const current = answersByPlayer[playerId];
    setDraft({ artist: current?.artist ?? '', song: current?.song ?? '' });
    setActivePlayerId(playerId);
  };

  // À chaque changement de question, on :
  // - remet activePlayerId à null (retour en mode liste)
  // - réinitialise les réponses pour tous les joueurs
  useEffect(() => {
    const initial = {};
    players.forEach((p) => {
      initial[p.id] = {
        artist: '',
        song: '',
        hasSubmitted: false,
      };
    });
    setAnswersByPlayer(initial);
    setDraft({ artist: '', song: '' });
    setActivePlayerId(players.length === 1 ? players[0].id : null);
  }, [question?.id, players]);

  // ------- LIMITE DE TEMPS : démarre quand l'extrait a été lu jusqu'au bout -------
  const firstPlaybackEnded = useSamplePlayedToEnd(sample);
  const [timerStartedAt, setTimerStartedAt] = useState(null);
  useEffect(() => {
    if (timeLimit != null && firstPlaybackEnded && timerStartedAt == null) {
      setTimerStartedAt(Date.now());
    }
  }, [timeLimit, firstPlaybackEnded, timerStartedAt]);
  const countdown = useCountdown(
    timerStartedAt != null ? timerStartedAt + timeLimit * 1000 : null
  );
  const timeUp = countdown.isOver;
  const shakeStyle = useUrgentShake(countdown);

  // Temps écoulé : ce qui est en cours de saisie est gardé, les joueurs
  // qui n'ont pas répondu n'ont pas de réponse, et on ne peut plus rien changer.
  useEffect(() => {
    if (!timeUp) return;
    const typedArtist = draft.artist.trim();
    const typedSong = draft.song.trim();
    setAnswersByPlayer((prev) => {
      const next = { ...prev };
      players.forEach((p) => {
        if (!next[p.id]?.hasSubmitted) {
          next[p.id] = { artist: '', song: '', hasSubmitted: true };
        }
      });
      if (activePlayerId && (typedArtist || typedSong)) {
        next[activePlayerId] = {
          artist: typedArtist,
          song: typedSong,
          hasSubmitted: true,
        };
      }
      return next;
    });
    setActivePlayerId(null);
    // On ne réagit qu'au passage à zéro
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp]);

  const allAnswered = useMemo(
    () =>
      timeUp ||
      players.every(
        (p) => answersByPlayer[p.id] && answersByPlayer[p.id].hasSubmitted
      ),
    [timeUp, players, answersByPlayer]
  );

  const commitAnswer = (playerId, artist, song) => {
    setAnswersByPlayer((prev) => ({
      ...prev,
      [playerId]: { artist, song, hasSubmitted: true },
    }));
    setActivePlayerId(null);
  };

  const handleSubmitAnswer = (playerId) => {
    const artist = draft.artist.trim();
    const song = draft.song.trim();
    // Au moins un des deux champs : on peut connaître l'artiste sans le titre
    if (!artist && !song) return;
    commitAnswer(playerId, artist, song);
  };

  // "I don't know" : réponse vide, 0 point, mais le joueur est compté comme ayant répondu.
  // Si le joueur avait déjà donné une réponse (il est passé par "Change"),
  // on la garde telle quelle : "I don't know" ne l'efface pas.
  const handleSkipAnswer = (playerId) => {
    const previous = answersByPlayer[playerId];
    if (previous?.hasSubmitted && (previous.artist || previous.song)) {
      setActivePlayerId(null);
      return;
    }
    commitAnswer(playerId, '', '');
  };

  const handleNextQuestion = () => {
    if (!allAnswered) return;
    sample.stop();
    onNext?.({ questionId: question.id, answersByPlayer });
  };

  // ------- RENDU DES BLOCS JOUEURS -------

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
          const answerState = answersByPlayer[player.id] || {
            hasSubmitted: false,
          };
          const hasAnswer = answerState.hasSubmitted;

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
                      <StreakFlame streak={streaks[player.id] ?? 0} />
                    </View>
                    {hasAnswer && (
                      <Text style={styles.answeredText}>{t('question.answered')}</Text>
                    )}
                  </View>
                </View>

                <AnswerStatusBadge
                  status={hasAnswer ? 'answered' : 'waiting'}
                  palette={stageTheme.palette}
                  style={styles.statusBadge}
                />

                <View style={styles.playerAction}>
                  <Button
                    variant="solid"
                    tone={tone}
                    size="sm"
                    title={t(hasAnswer ? 'common.change' : 'common.answer')}
                    onPress={() => openPlayerInput(player.id)}
                    disabled={timeUp}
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

  const renderPlayerInput = () => {
    const player = players.find((p) => p.id === activePlayerId);
    if (!player) return null;

    const avatarSource = getAvatarSource(player.avatarId);
    const answerState = answersByPlayer[player.id];

    const updateField = (field, value) => {
      setDraft((prev) => ({ ...prev, [field]: value }));
    };

    return (
      <View
        style={[
          styles.playersCard,
          { backgroundColor: stageTheme.cardBackground },
        ]}
      >
        <View style={styles.inputHeader}>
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

        <View style={styles.inputFields}>
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: stageTheme.palette[500],
                backgroundColor: stageTheme.cardBackground,
                color: stageTheme.cardText,
              },
            ]}
            placeholder={t('common.artistName')}
            placeholderTextColor={stageTheme.palette[700]}
            value={draft.artist}
            onChangeText={(text) => updateField('artist', text)}
            // on masque le texte s'il a déjà soumis une réponse
            // (sauf en solo : personne d'autre ne regarde l'écran)
            secureTextEntry={!isSolo && answerState?.hasSubmitted}
          />
          <TextInput
            style={[
              styles.textInput,
              {
                borderColor: stageTheme.palette[500],
                backgroundColor: stageTheme.cardBackground,
                color: stageTheme.cardText,
              },
            ]}
            placeholder={t('common.songName')}
            placeholderTextColor={stageTheme.palette[700]}
            value={draft.song}
            onChangeText={(text) => updateField('song', text)}
            secureTextEntry={!isSolo && answerState?.hasSubmitted}
          />
        </View>

        <View style={styles.inputFooter}>
          <Button
            variant="light"
            tone={tone}
            size="sm"
            title={t('common.cancel')}
            style={styles.inputFooterButton}
            onPress={() => setActivePlayerId(null)}
          />
          <Button
            variant="light"
            tone={tone}
            size="sm"
            title={t('common.iDontKnow')}
            style={[styles.inputFooterButton, styles.inputFooterButtonWide]}
            onPress={() => handleSkipAnswer(player.id)}
          />
          <Button
            variant="solid"
            tone={tone}
            size="sm"
            title={t('common.submit')}
            style={styles.inputFooterButton}
            onPress={() => handleSubmitAnswer(player.id)}
            disabled={!draft.artist.trim() && !draft.song.trim()}
          />
        </View>
      </View>
    );
  };

  const isInInputMode = activePlayerId != null;

  return (
    <Animated.View style={[styles.shakeRoot, shakeStyle]}>
    <ScreenContainer
      scroll
      wide
      style={{ backgroundColor: stageTheme.background }}
      contentStyle={[styles.content, isWide && styles.contentWide]}
      keyboardShouldPersistTaps="handled"
    >
      <TwoColumns
        left={
          <TrackHeader
            title={question.title}
            coverSource={question.coverSource}
            color={stageTheme.primaryText}
            label={
              questionCount
                ? t('question.position', {
                    number: questionNumber,
                    count: questionCount,
                    label: t('question.originalTrack'),
                  })
                : t('question.originalTrack')
            }
          >
            <SamplePlayButton
              tone={tone}
              label={t('question.playSample')}
              isPlaying={sample.isPlaying}
              progress={sampleProgress}
              onPlay={sample.play}
              onStop={sample.stop}
            />
          </TrackHeader>
        }
        right={
          <>
            <QuestionPrompt
              stageTheme={stageTheme}
              timeLimit={timeLimit}
              countdown={countdown}
            />

            {/* Bloc joueurs OU bloc input joueur */}
            {isInInputMode ? renderPlayerInput() : renderPlayersList()}

            <Spacer />

            <Button
              variant="light"
              tone={tone}
              size="lg"
              title={nextLabel ?? t('common.nextQuestion')}
              onPress={handleNextQuestion}
              disabled={!allAnswered}
            />
          </>
        }
      />
    </ScreenContainer>
    </Animated.View>
  );
}

export default SampleQuestionScreen;

const styles = StyleSheet.create({
  shakeRoot: {
    flex: 1,
  },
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
    justifyContent: 'space-between',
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
  playerTexts: {
    flex: 1,
    minWidth: 0,
  },
  playerName: {
    ...theme.typography.bodyMd,
    flexShrink: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    marginLeft: 8,
  },
  answeredText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.green[700],
  },
  playerAction: {
    marginLeft: 12,
    width: 100,
  },
  playerSeparator: {
    height: 2,
    marginVertical: 8,
  },
  inputHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputFields: {
    gap: 10,
    marginBottom: 12,
  },
  textInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    paddingHorizontal: 12,
    minWidth: 0,
    ...theme.typography.bodyMd,
  },
  // Les boutons se partagent la ligne ; sur écran très étroit,
  // le dernier passe à la ligne plutôt que de tronquer son texte.
  inputFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  // Largeur de base ≈ largeur du libellé (le texte du Button ne la donne pas)
  inputFooterButton: {
    flexGrow: 1,
    flexBasis: 100,
  },
  inputFooterButtonWide: {
    flexBasis: 150,
  },
});
