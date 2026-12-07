// src/screens/online/OnlineQuestionView.js
//
// Une question en mode en ligne. Chaque joueur répond sur son appareil ;
// l'hôte pilote la partie. S'il est maître du jeu, il n'a pas de réponse
// à donner. Selon le réglage audio (voir useOnlinePlayback) :
//  - Same room : seul l'hôte joue l'extrait, et passe à la suite ;
//  - Remote : l'extrait part tout seul sur chaque appareil en même temps
//    (l'hôte peut le relancer pour tous).
// Dans les deux cas, c'est l'hôte qui passe à la correction.
// Avec une limite de temps, l'hôte lance le compte à rebours quand
// l'extrait a été lu jusqu'au bout ; à zéro, les réponses sont figées.

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AnswerStatusBadge } from '../../components/AnswerStatusBadge';
import { Button } from '../../components/Button';
import { isPerQuestionCorrection } from '../../config/gameConfig';
import { OnlinePlayerRow } from '../../components/OnlinePlayerRow';
import { PlaybackIndicator } from '../../components/PlaybackIndicator';
import { QuestionPrompt } from '../../components/QuestionPrompt';
import { SamplePlayButton } from '../../components/SamplePlayButton';
import { StreakFlame } from '../../components/StreakFlame';
import { useUrgentShake } from '../../lib/useUrgentShake';
import { ScreenContainer } from '../../components/ScreenContainer';
import { TrackHeader } from '../../components/TrackHeader';
import { Spacer, TwoColumns } from '../../components/TwoColumns';
import { useCountdown } from '../../lib/useCountdown';
import { useLayout } from '../../lib/useLayout';
import {
  getCurrentAnswers,
  getRoomRoundQuestions,
  getTimerEndsAt,
  goToNextQuestion,
  goToPreviousQuestion,
  isAnswerFinal,
  isAudioOnAllDevices,
  startEditingAnswer,
  startQuestionTimer,
  submitAnswer,
  useServerTimeOffset,
} from '../../online/roomApi';
import { useOnlinePlayback } from '../../online/useOnlinePlayback';
import { recordQuestionPlayed } from '../../lib/playHistory';
import { getStageTheme } from '../../theme/stageTheme';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

/**
 * - players : joueurs qui répondent (sans l'hôte s'il est maître du jeu)
 * - timeLimit : secondes pour répondre, ou null
 * - streaks : { [uid]: bonnes réponses d'affilée } (voir lib/streaks)
 */
export function OnlineQuestionView({
  code,
  room,
  uid,
  isHost,
  players,
  timeLimit = null,
  question,
  streaks = {},
}) {
  const t = useT();
  const stageTheme = getStageTheme(room.stageId);
  const tone = stageTheme.family;
  const { isWide } = useLayout();

  const questions = getRoomRoundQuestions(room);
  const questionNumber = (room.questionIndex ?? 0) + 1;
  const isLastQuestion = questionNumber >= questions.length;

  const answers = getCurrentAnswers(room);
  const myAnswer = answers[uid] ?? null;
  // Faux pour l'hôte maître du jeu : il ne répond pas
  const isCompeting = players.some((p) => p.id === uid);

  // Une réponse en cours de modification ne compte pas comme donnée
  const answeredCount = players.filter((p) => isAnswerFinal(answers[p.id])).length;
  // Les joueurs hors ligne ne bloquent pas la suite : on n'attend que
  // ceux qui sont connectés.
  const missingCount = players.filter(
    (p) => p.isConnected && !isAnswerFinal(answers[p.id])
  ).length;

  // ------- Extrait : chez l'hôte ou sur chaque appareil -------
  const audioOnAll = isAudioOnAllDevices(room);
  const playback = useOnlinePlayback({
    code,
    room,
    isHost,
    kind: 'sample',
    questionId: question.id,
    source: question.audioSource,
    audioOnAll,
    // Same room : l'hôte lance l'extrait lui-même
    autoStart: audioOnAll,
  });

  // ------- Limite de temps -------
  const offset = useServerTimeOffset();
  const countdown = useCountdown(getTimerEndsAt(room, question.id), offset);
  const timeUp = countdown.isOver;
  const shakeStyle = useUrgentShake(countdown);
  const allAnswered = timeUp || missingCount === 0;

  // L'hôte lance le compte à rebours quand l'extrait a été lu jusqu'au bout
  const firstPlaybackEnded = playback.playedToEnd;
  const timerRequestedRef = useRef(room.timer?.questionId === question.id);
  useEffect(() => {
    if (!isHost || timeLimit == null || !firstPlaybackEnded) return;
    if (timerRequestedRef.current) return;
    timerRequestedRef.current = true;
    startQuestionTimer(code, question.id).catch(() => {
      timerRequestedRef.current = false;
    });
  }, [isHost, timeLimit, firstPlaybackEnded, code, question.id]);

  // ------- Réponse du joueur -------
  const [editing, setEditing] = useState(!isAnswerFinal(myAnswer));
  // "Cancel" n'a de sens que si on modifie une réponse déjà envoyée
  // (pas pendant l'envoi de la première).
  const [canCancel, setCanCancel] = useState(!!myAnswer);
  const [draft, setDraft] = useState({
    artist: myAnswer?.artist ?? '',
    song: myAnswer?.song ?? '',
  });
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const send = async (answer) => {
    setSending(true);
    setSendError('');
    // On referme le formulaire tout de suite (sans attendre la confirmation
    // du serveur) pour éviter un affichage intermédiaire.
    setEditing(false);
    try {
      await submitAnswer(code, room, answer);
    } catch {
      // Le plus souvent : l'hôte est passé à la question suivante entre-temps
      setEditing(true);
      setSendError(t('question.sendError'));
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = () => {
    const artist = draft.artist.trim();
    const song = draft.song.trim();
    if (!artist && !song) return;
    send({ artist, song });
  };

  const handleDontKnow = () => {
    setDraft({ artist: '', song: '' });
    send({ artist: '', song: '' });
  };

  const handleChange = () => {
    setDraft({ artist: myAnswer?.artist ?? '', song: myAnswer?.song ?? '' });
    setEditing(true);
    setCanCancel(true);
    // Prévient l'hôte : il devra attendre que la réponse soit renvoyée
    startEditingAnswer(code, room, myAnswer).catch(() => {});
  };

  // Annuler la modification = renvoyer la réponse précédente telle quelle
  const handleCancelEdit = () => {
    send({ artist: myAnswer?.artist ?? '', song: myAnswer?.song ?? '' });
  };

  // Temps écoulé : ce qui est en cours de saisie est envoyé (le serveur
  // l'accepte encore quelques secondes), sinon la réponse précédente
  // est gardée telle quelle.
  useEffect(() => {
    if (!timeUp || !isCompeting || !editing) return;
    const artist = draft.artist.trim();
    const song = draft.song.trim();
    if (artist || song) send({ artist, song });
    else if (myAnswer) handleCancelEdit();
    else setEditing(false);
    // On ne réagit qu'au passage à zéro
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeUp]);

  // ------- Passage à la suite (hôte) -------
  const [advancing, setAdvancing] = useState(false);
  const handleNext = async () => {
    setAdvancing(true);
    playback.stopLocal();
    // Historique de l'hôte : cette question ne sera plus proposée en priorité
    recordQuestionPlayed(question, answers, players.map((p) => p.id));
    try {
      await goToNextQuestion(code, room);
    } finally {
      setAdvancing(false);
    }
  };

  const handlePrevious = async () => {
    setAdvancing(true);
    playback.stopLocal();
    try {
      await goToPreviousQuestion(code, room);
    } finally {
      setAdvancing(false);
    }
  };

  const isFirstQuestion = questionNumber <= 1;
  const perQuestion = isPerQuestionCorrection();

  const nextLabel = t(
    perQuestion
      ? 'common.seeAnswer'
      : isLastQuestion
        ? 'question.finishStage'
        : 'common.nextQuestion'
  );

  const textInputStyle = [
    styles.textInput,
    { borderColor: stageTheme.palette[500], color: stageTheme.cardText },
  ];

  // ------- Ma réponse -------
  const lockedAnswer = (
    <View style={styles.sentTexts}>
      <Text style={[styles.sentTitle, { color: stageTheme.cardText }]}>
        {t(myAnswer ? 'question.timeUpLocked' : 'question.timeUp')}
      </Text>
      <Text
        style={[styles.sentDetail, { color: stageTheme.cardText }]}
        numberOfLines={2}
      >
        {myAnswer ? formatAnswer(myAnswer, t) : t('common.noAnswer')}
      </Text>
    </View>
  );

  const answerCard = !isCompeting ? null : (
    <View style={[styles.card, { backgroundColor: stageTheme.cardBackground }]}>
      {timeUp && !sending ? (
        lockedAnswer
      ) : editing ? (
        <>
          <TextInput
            style={textInputStyle}
            placeholder={t('common.artistName')}
            placeholderTextColor={stageTheme.palette[700]}
            value={draft.artist}
            onChangeText={(artist) => setDraft((d) => ({ ...d, artist }))}
            autoCorrect={false}
          />
          <TextInput
            style={textInputStyle}
            placeholder={t('common.songName')}
            placeholderTextColor={stageTheme.palette[700]}
            value={draft.song}
            onChangeText={(song) => setDraft((d) => ({ ...d, song }))}
            autoCorrect={false}
            onSubmitEditing={handleSubmit}
          />
          <View style={styles.inputFooter}>
            {canCancel && (
              <Button
                variant="light"
                tone={tone}
                size="sm"
                title={t('common.cancel')}
                style={styles.inputFooterButton}
                onPress={handleCancelEdit}
                disabled={sending}
              />
            )}
            <Button
              variant="light"
              tone={tone}
              size="sm"
              title={t('common.iDontKnow')}
              style={[styles.inputFooterButton, styles.inputFooterButtonWide]}
              onPress={handleDontKnow}
              disabled={sending}
            />
            <Button
              variant="solid"
              tone={tone}
              size="sm"
              title={t('common.submit')}
              style={styles.inputFooterButton}
              onPress={handleSubmit}
              disabled={sending || (!draft.artist.trim() && !draft.song.trim())}
            />
          </View>
          {!!sendError && (
            <Text style={[styles.errorText, { color: stageTheme.cardText }]}>
              {sendError}
            </Text>
          )}
        </>
      ) : (
        <View style={styles.sentRow}>
          <View style={styles.sentTexts}>
            <Text style={[styles.sentTitle, { color: stageTheme.cardText }]}>
              {t('question.answerSent')}
            </Text>
            <Text
              style={[styles.sentDetail, { color: stageTheme.cardText }]}
              numberOfLines={2}
            >
              {formatAnswer(myAnswer, t)}
            </Text>
          </View>
          <View style={styles.changeButton}>
            <Button
              variant="solid"
              tone={tone}
              size="sm"
              title={t('common.change')}
              onPress={handleChange}
            />
          </View>
        </View>
      )}
    </View>
  );

  // ------- Qui a répondu (grille de deux colonnes) -------
  const answeredCard = (
    <View style={[styles.card, { backgroundColor: stageTheme.cardBackground }]}>
      <Text style={[styles.cardTitle, { color: stageTheme.cardText }]}>
        {t('question.answersCount', { count: answeredCount, total: players.length })}
      </Text>
      <View style={styles.grid}>
        {players.map((player) => (
          <View key={player.id} style={styles.gridItem}>
            <OnlinePlayerRow
              player={player}
              isMe={player.id === uid}
              textColor={stageTheme.cardText}
              avatarSize={36}
              nameAccessory={<StreakFlame streak={streaks[player.id] ?? 0} />}
              right={
                <AnswerStatusBadge
                  size={28}
                  palette={stageTheme.palette}
                  status={
                    isAnswerFinal(answers[player.id])
                      ? 'answered'
                      : player.isConnected
                        ? 'waiting'
                        : 'offline'
                  }
                />
              }
            />
          </View>
        ))}
      </View>
    </View>
  );

  // ------- Suite -------
  const footer = isHost ? (
    <>
      <View style={styles.navRow}>
        {/* Pas de retour arrière si la question précédente a déjà
            été corrigée : on pourrait changer sa réponse. */}
        {!perQuestion && (
          <Button
            variant="light"
            tone={tone}
            size="lg"
            icon={<Text style={[styles.navIcon, { color: stageTheme.palette[700] }]}>◀</Text>}
            onPress={handlePrevious}
            disabled={isFirstQuestion || advancing}
            style={styles.prevButton}
          />
        )}
        <Button
          variant="light"
          tone={tone}
          size="lg"
          title={nextLabel}
          onPress={handleNext}
          disabled={!allAnswered || advancing}
          style={styles.nextButton}
        />
      </View>
      {!allAnswered && !timeUp && (
        <View style={styles.waitingRow}>
          <Text style={[styles.waitingText, { color: stageTheme.primaryText }]}>
            {t('question.missing', { count: missingCount })}
          </Text>
          <Button
            variant="solid"
            tone={tone}
            size="sm"
            title={t('question.continueAnyway')}
            onPress={handleNext}
            disabled={advancing}
            style={styles.skipButton}
          />
        </View>
      )}
    </>
  ) : (
    <Text style={[styles.hintText, { color: stageTheme.primaryText }]}>
      {t(
        timeUp
          ? 'question.hintTimeUp'
          : allAnswered
            ? 'question.hintAllAnswered'
            : timeLimit != null
              ? 'question.hintUntilTimeUp'
              : 'question.hintUntilHost'
      )}
    </Text>
  );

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
            label={t('question.position', {
              number: questionNumber,
              count: questions.length,
              label: t('question.originalTrack'),
            })}
          >
            <SamplePlayButton
              tone={tone}
              label={t(
                !isHost
                  ? 'common.waitingHost'
                  : !audioOnAll
                    ? 'question.playSample'
                    : playback.hasPlayed
                      ? 'playback.replayForAll'
                      : 'playback.startNow'
              )}
              isPlaying={playback.isPlaying}
              progress={playback.progress}
              onPlay={playback.play}
              onStop={playback.stop}
            />
            {audioOnAll && (
              <PlaybackIndicator
                playback={playback}
                kind="sample"
                color={stageTheme.primaryText}
                tone={tone}
              />
            )}
          </TrackHeader>
        }
        right={
          <>
            <QuestionPrompt
              stageTheme={stageTheme}
              timeLimit={timeLimit}
              countdown={countdown}
            />
            {answerCard}
            {answeredCard}
            <Spacer min={0} />
            {footer}
          </>
        }
      />
    </ScreenContainer>
    </Animated.View>
  );
}

export default OnlineQuestionView;

function formatAnswer(answer, t) {
  if (!answer || (!answer.artist && !answer.song)) return t('common.iDontKnow');
  return [answer.artist, answer.song].filter(Boolean).join(' – ');
}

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
  card: {
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 12,
  },
  cardTitle: {
    ...theme.typography.bodyMd,
    marginBottom: 8,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 8,
    columnGap: 12,
  },
  // Deux joueurs par ligne (l'écart entre colonnes est déduit)
  gridItem: {
    width: '47%',
    flexGrow: 1,
  },
  textInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 2,
    paddingHorizontal: 12,
    marginBottom: 10,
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
  errorText: {
    ...theme.typography.bodySmCondensed,
    marginTop: 8,
    textAlign: 'center',
  },
  sentRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sentTexts: {
    flex: 1,
    marginRight: 12,
  },
  sentTitle: {
    ...theme.typography.headingSm,
  },
  sentDetail: {
    ...theme.typography.bodyMd,
  },
  changeButton: {
    width: 110,
  },
  navRow: {
    flexDirection: 'row',
    gap: 12,
  },
  prevButton: {
    width: 75,
  },
  nextButton: {
    flex: 1,
  },
  navIcon: {
    ...theme.typography.headingSm,
  },
  // "N players have not answered yet." + "Continue anyway" sur une ligne
  // si la place le permet, sinon le bouton passe dessous (centré).
  waitingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 12,
    marginTop: 12,
  },
  waitingText: {
    ...theme.typography.bodyMd,
    textAlign: 'center',
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 200,
  },
  // Largeur fixe : le libellé du Button ne lui donne pas de largeur propre
  skipButton: {
    width: 200,
  },
  hintText: {
    ...theme.typography.bodyMd,
    textAlign: 'center',
    marginTop: 8,
  },
});
