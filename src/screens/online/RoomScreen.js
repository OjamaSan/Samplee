// src/screens/online/RoomScreen.js
//
// Écran unique d'une partie en ligne (/room/CODE). Il suit l'état de la
// partie dans Firebase et affiche la vue correspondant à l'étape en cours :
// tous les appareils changent d'écran en même temps quand l'hôte avance.
// Si l'hôte perd la connexion en cours de partie, elle se met en pause
// pour tout le monde ; il la reprend en se reconnectant.

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '../../components/Button';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ProfileForm } from '../../components/ProfileForm';
import {
  ScreenContainer,
  useScrollToEndWhen,
} from '../../components/ScreenContainer';
import { loadProfile, saveProfile } from '../../online/localProfile';
import { useKeepScreenOn } from '../../online/useKeepScreenOn';
import { OnlinePlayerRow } from '../../components/OnlinePlayerRow';
import {
  computeScores,
  endGame,
  getCompetitors,
  getCorrectionQuestion,
  getLastRoundDifficulty,
  getCurrentQuestion,
  getPlayerList,
  getRoomRoundQuestions,
  getRoomSettings,
  isRoomPaused,
  joinRoom,
  leaveRoom,
  MAX_PLAYERS,
  playAgain,
  resumeGame,
  sanitizeName,
  setPhase,
  startCorrection,
  startStage,
  updateSettings,
  useHostHeartbeat,
  usePauseWhenHostAbsent,
  usePresence,
  useRoom,
  useServerTimeOffset,
} from '../../online/roomApi';
import { isPerQuestionCorrection, MAX_POINTS_PER_QUESTION } from '../../config/gameConfig';
import { getRoomStreaks } from '../../lib/streaks';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';
import GameEndScreen from '../GameEndScreen';
import { GameSettingsScreen } from '../GameSettingsScreen';
import StageEndScreen from '../StageEndScreen';
import StageScoreScreen from '../StageScoreScreen';
import StageSelectScreen from '../StageSelectScreen';
import { OnlineCorrectionView } from './OnlineCorrectionView';
import { LobbyView } from './LobbyView';
import { OnlineQuestionView } from './OnlineQuestionView';

export function RoomScreen({ code, onExit }) {
  const t = useT();
  const { uid, room, loading, error } = useRoom(code);

  const isMember = !!(uid && room?.players?.[uid]);
  const isHost = !!(uid && room?.hostUid === uid);
  usePresence(code, uid, isMember);
  useKeepScreenOn(isMember);

  // ------- Pause si l'hôte s'absente -------
  const connected = useHostHeartbeat(code, isHost && isMember);
  const offset = useServerTimeOffset();
  usePauseWhenHostAbsent(
    code,
    room,
    offset,
    isMember && !isHost && IN_GAME_PHASES.includes(room?.phase)
  );
  const pausedAt = room?.pausedAt;
  useEffect(() => {
    // L'hôte de retour reprend la partie
    if (!isHost || connected !== true || typeof pausedAt !== 'number') return;
    resumeGame(code, room, offset).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHost, connected, pausedAt, code]);

  const players = useMemo(() => getPlayerList(room), [room]);
  // Ceux qui répondent et sont classés (sans l'hôte s'il est maître du jeu)
  const competitors = useMemo(() => getCompetitors(room, players), [room, players]);
  const settings = getRoomSettings(room);

  // Réglages ouverts par l'hôte depuis la salle d'attente
  const [editingSettings, setEditingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState('');

  // Quitter une partie en cours (avec confirmation)
  const [confirmQuit, setConfirmQuit] = useState(false);
  const [quitting, setQuitting] = useState(false);

  if (loading) {
    return (
      <MessageView>
        <ActivityIndicator color={theme.colors.rouge[100]} size="large" />
      </MessageView>
    );
  }

  if (error) {
    return (
      <MessageView
        title={t('room.connectionProblem')}
        text={error.message}
        onExit={onExit}
      />
    );
  }

  if (!room) {
    return (
      <MessageView
        title={t('room.notFoundTitle')}
        text={t('room.notFoundText', { code })}
        onExit={onExit}
      />
    );
  }

  // Arrivé par un lien partagé, pas encore inscrit dans la partie
  if (!isMember) {
    if (room.phase !== 'lobby') {
      return (
        <MessageView
          title={t('room.startedTitle')}
          text={t('room.startedText')}
          onExit={onExit}
        />
      );
    }
    if (competitors.length >= MAX_PLAYERS) {
      return (
        <MessageView
          title={t('room.fullTitle')}
          text={t('room.fullText', { max: MAX_PLAYERS })}
          onExit={onExit}
        />
      );
    }
    return <JoinView code={code} players={players} onExit={onExit} />;
  }

  const handleLeave = async () => {
    await leaveRoom(code).catch(() => {});
    onExit?.();
  };

  const handleQuitGame = async () => {
    setQuitting(true);
    try {
      // L'hôte pilote la partie : s'il part, elle s'arrête pour tout le monde
      if (isHost) await endGame(code).catch(() => {});
      await leaveRoom(code).catch(() => {});
    } finally {
      setQuitting(false);
      setConfirmQuit(false);
    }
    onExit?.();
  };

  const handleSaveSettings = async (next) => {
    setSavingSettings(true);
    setSettingsError('');
    try {
      await updateSettings(code, next);
      setEditingSettings(false);
    } catch {
      setSettingsError(t('room.saveSettingsError'));
    } finally {
      setSavingSettings(false);
    }
  };

  const renderPhase = () => {
  switch (room.phase) {
    case 'lobby':
      if (isHost && editingSettings) {
        return (
          <GameSettingsScreen
            settings={settings}
            // Remote : pas de maître du jeu
            showHostRole={settings.audio !== 'everyone'}
            confirmLabel={t('room.saveSettings')}
            onConfirm={handleSaveSettings}
            onBack={() => {
              setSettingsError('');
              setEditingSettings(false);
            }}
            busy={savingSettings}
            error={settingsError}
          />
        );
      }
      return (
        <LobbyView
          code={code}
          uid={uid}
          isHost={isHost}
          players={players}
          competitors={competitors}
          settings={settings}
          onEditSettings={() => setEditingSettings(true)}
          onStart={() => setPhase(code, 'stageSelect')}
          onLeave={handleLeave}
        />
      );

    case 'stageSelect':
      if (isHost) {
        return (
          <StageSelectScreen
            onBack={() => setPhase(code, 'lobby')}
            stageLength={settings.stageLength}
            initialDifficulty={getLastRoundDifficulty(room)}
            onPlay={(stage, difficulty) =>
              startStage(code, room, stage.id, difficulty)
            }
          />
        );
      }
      return (
        <WaitingView
          title={t('room.choosingStage')}
          players={players}
          uid={uid}
        />
      );

    case 'question': {
      const question = getCurrentQuestion(room);
      if (!question) {
        return <MessageView title={t('room.unknownQuestion')} onExit={onExit} />;
      }
      return (
        <OnlineQuestionView
          // Nouvel écran (réponse vide, audio arrêté) à chaque question
          key={room.questionId}
          code={code}
          room={room}
          uid={uid}
          isHost={isHost}
          players={competitors}
          timeLimit={settings.timeLimit}
          question={question}
          // Séries sur les questions déjà corrigées seulement
          streaks={getRoomStreaks(
            room,
            isPerQuestionCorrection() ? room.questionIndex ?? 0 : 0,
            competitors.map((p) => p.id)
          )}
        />
      );
    }

    case 'stageEnd':
      return (
        <StageEndScreen
          stageId={room.stageId}
          onSeeAnswers={isHost ? () => startCorrection(code) : undefined}
        />
      );

    case 'correction': {
      const question = getCorrectionQuestion(room);
      if (!question) {
        return <MessageView title={t('room.unknownQuestion')} onExit={onExit} />;
      }
      return (
        <OnlineCorrectionView
          // Nouvel écran (audio arrêté) à chaque question corrigée
          key={question.id}
          code={code}
          room={room}
          uid={uid}
          isHost={isHost}
          players={competitors}
          question={question}
          streaksBefore={getRoomStreaks(
            room,
            room.correctionIndex ?? 0,
            competitors.map((p) => p.id)
          )}
        />
      );
    }

    case 'stageScore':
      return (
        <StageScoreScreen
          stageId={room.stageId}
          players={competitors}
          scores={computeScores(room, competitors, room.roundId)}
          maxScore={getRoomRoundQuestions(room).length * MAX_POINTS_PER_QUESTION}
          onNextStage={isHost ? () => setPhase(code, 'stageSelect') : undefined}
          stageLength={settings.stageLength}
          onReplay={
            isHost
              ? () => startStage(code, room, room.stageId, getLastRoundDifficulty(room))
              : undefined
          }
          onEndGame={isHost ? () => setPhase(code, 'gameEnd') : undefined}
        />
      );

    case 'gameEnd':
      return (
        <GameEndScreen
          players={competitors}
          scores={computeScores(room, competitors)}
          maxScore={
            Object.keys(room.rounds ?? {}).reduce(
              (sum, rid) => sum + getRoomRoundQuestions(room, rid).length,
              0
            ) * MAX_POINTS_PER_QUESTION
          }
          onPlayAgain={isHost ? () => playAgain(code) : undefined}
          onBackToMenu={handleLeave}
        />
      );

    case 'closed':
      return (
        <MessageView
          title={t('room.gameOverTitle')}
          text={t('room.gameOverText')}
          onExit={handleLeave}
        />
      );

    default:
      return (
        <MessageView
          title={t('room.unknownStateTitle')}
          text={t('room.unknownStateText')}
          onExit={onExit}
        />
      );
  }
  };

  // Bouton "quitter" pendant la partie (hors salle d'attente et fin de
  // partie, qui ont déjà leur bouton ; l'hôte qui choisit un stage a "Back").
  const canQuit =
    IN_GAME_PHASES.includes(room.phase) &&
    !(isHost && room.phase === 'stageSelect');

  // Pause : chez les joueurs, l'hôte est parti ; chez l'hôte, c'est sa
  // propre connexion qui est tombée (il ne voit pas encore pausedAt)
  const inGame = IN_GAME_PHASES.includes(room.phase);
  const pauseMessage = !inGame
    ? null
    : isHost
      ? connected === false && { title: t('room.reconnectingTitle'), text: t('room.reconnectingText') }
      : isRoomPaused(room) && { title: t('room.pausedTitle'), text: t('room.pausedText') };

  return (
    <View style={styles.roomRoot}>
      {renderPhase()}

      {!!pauseMessage && (
        <View style={styles.pauseOverlay} accessibilityLiveRegion="polite">
          <View style={styles.pauseCard}>
            <Text style={[theme.typography.headingSm, styles.pauseTitle]}>
              {pauseMessage.title}
            </Text>
            <Text style={styles.pauseText}>{pauseMessage.text}</Text>
            <ActivityIndicator color={theme.colors.rouge[700]} />
          </View>
        </View>
      )}

      {canQuit && (
        <View style={styles.quitOverlay} pointerEvents="box-none">
          <View style={styles.quitButton}>
            <Button
              variant="light"
              tone="rouge"
              size="sm"
              icon={<Text style={styles.quitIcon}>✕</Text>}
              onPress={() => setConfirmQuit(true)}
            />
          </View>
        </View>
      )}

      <ConfirmDialog
        visible={confirmQuit}
        title={t('room.leaveTitle')}
        message={t(isHost ? 'room.leaveHost' : 'room.leavePlayer')}
        confirmLabel={t(isHost ? 'room.endGame' : 'common.leave')}
        // Rester dans la partie est l'action mise en avant
        primary="cancel"
        onConfirm={handleQuitGame}
        onCancel={() => setConfirmQuit(false)}
        busy={quitting}
      />
    </View>
  );
}

const IN_GAME_PHASES = [
  'stageSelect',
  'question',
  'stageEnd',
  'correction',
  'stageScore',
];

export default RoomScreen;

// ---------- Rejoindre via un lien ----------

function JoinView({ code, players, onExit }) {
  const t = useT();
  const [profile, setProfile] = useState(() => loadProfile());
  const [busy, setBusy] = useState(false);
  const [joinError, setJoinError] = useState('');
  const scrollRef = useRef(null);

  const hasName = sanitizeName(profile.name).length > 0;
  // Vérifié aussi au moment de rejoindre ; ici pour prévenir tout de suite
  const nameTaken = players.some(
    (p) =>
      sanitizeName(p.name).toLowerCase() ===
      sanitizeName(profile.name).toLowerCase()
  );

  // Le message d'erreur s'affiche sous le bouton : on le fait apparaître
  useScrollToEndWhen(scrollRef, joinError || (nameTaken ? 'name-taken' : ''));

  const handleJoin = async () => {
    setBusy(true);
    setJoinError('');
    try {
      saveProfile(profile);
      await joinRoom(code, profile);
      // Pas de navigation : l'écran se met à jour tout seul dès que
      // Firebase confirme l'inscription.
    } catch (err) {
      setJoinError(err?.message || t('room.joinError'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ScreenContainer
      scroll
      scrollRef={scrollRef}
      style={styles.container}
      contentStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
        <View style={styles.headerRow}>
          <View style={styles.backButtonWrapper}>
            <Button
              variant="light"
              tone="rouge"
              size="sm"
              title={t('common.back')}
              onPress={onExit}
            />
          </View>
        </View>

        <Text style={[theme.typography.headingLg, styles.title]}>
          {t('room.joinTitle', { code })}
        </Text>

        <ProfileForm
          profile={profile}
          onChange={setProfile}
        />

        <View style={styles.footer}>
          <Button
            title={t('common.join')}
            variant="solid"
            tone="green"
            size="lg"
            onPress={handleJoin}
            disabled={!hasName || nameTaken || busy}
          />
        </View>

        {nameTaken && !joinError && (
          <Text style={styles.errorText}>
            {t('room.nameTaken')}
          </Text>
        )}
        {!!joinError && <Text style={styles.errorText}>{joinError}</Text>}
    </ScreenContainer>
  );
}

// ---------- Attente (les autres joueurs pendant que l'hôte choisit) ----------

function WaitingView({ title, players, uid }) {
  return (
    <ScreenContainer
      scroll
      style={styles.container}
      contentStyle={styles.scrollContent}
    >
        <Text style={[theme.typography.headingMd, styles.waitingTitle]}>
          {title}
        </Text>
        <ActivityIndicator color={theme.colors.rouge[100]} />
        <View style={styles.waitingCard}>
          {players.map((player, index) => (
            <View key={player.id}>
              <OnlinePlayerRow player={player} isMe={player.id === uid} />
              {index < players.length - 1 && (
                <View style={styles.waitingSeparator} />
              )}
            </View>
          ))}
        </View>
    </ScreenContainer>
  );
}

// ---------- Message plein écran ----------

function MessageView({ title, text, onExit, children }) {
  const t = useT();
  return (
    <ScreenContainer style={[styles.container, styles.centered]}>
      <View style={styles.messageContent}>
        {title && (
          <Text style={[theme.typography.headingMd, styles.messageTitle]}>
            {title}
          </Text>
        )}
        {text && <Text style={styles.messageText}>{text}</Text>}
        {children}
        {onExit && (
          <View style={styles.messageButton}>
            <Button
              title={t('common.backToMenu')}
              variant="light"
              tone="rouge"
              size="sm"
              onPress={onExit}
            />
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  roomRoot: {
    flex: 1,
  },
  quitOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  quitButton: {
    width: 44,
  },
  pauseOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  pauseCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    boxShadow: '0px 8px 24px rgba(0, 0, 0, 0.25)',
  },
  pauseTitle: {
    color: theme.colors.rouge[700],
    textAlign: 'center',
  },
  pauseText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[900],
    textAlign: 'center',
  },
  quitIcon: {
    ...theme.typography.headingSm,
    color: theme.colors.rouge[700],
  },
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  centered: {
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  headerRow: {
    marginBottom: 16,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.rouge[100],
    marginBottom: 24,
  },
  footer: {
    marginTop: 24,
  },
  errorText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    textAlign: 'center',
  },
  messageContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  messageTitle: {
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginBottom: 12,
  },
  messageText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginBottom: 16,
  },
  waitingTitle: {
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginTop: 48,
    marginBottom: 16,
  },
  waitingCard: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    padding: 16,
    marginTop: 32,
  },
  waitingSeparator: {
    height: 2,
    backgroundColor: theme.colors.rouge[300],
    marginVertical: 12,
  },
  messageButton: {
    width: 200,
    marginTop: 16,
  },
});
