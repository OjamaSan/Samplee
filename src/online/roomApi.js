// src/online/roomApi.js
//
// Tout ce qui lit / écrit une partie en ligne dans Firebase.
//
// Structure d'une partie : rooms/{CODE}
//   hostUid      : uid de l'hôte (seul autorisé à piloter la partie)
//   createdAt    : timestamp
//   phase        : 'lobby' | 'stageSelect' | 'question' | 'stageEnd' | ...
//   stageId, roundId, questionIndex, questionId : stage, manche et question
//                   en cours
//   rounds/{roundId}: { stageId, difficulty, questionIds } manches de la
//                   partie : questions tirées par l'hôte au lancement du stage,
//                   selon la difficulté choisie pour ce stage (voir lib/rounds).
//                   Rejouer un stage crée une nouvelle manche.
//   players/{uid}: { name, avatarId, joinedAt }  ← écrit par le joueur lui-même
//   presence/{uid}: true tant que le joueur est connecté (effacé
//                   automatiquement par Firebase à la déconnexion)
//   answers/{roundId}/{questionId}/{uid}: { artist, song, editing? }
//                   ← écrit par le joueur, uniquement pendant SA question.
//                   editing: true tant qu'il modifie sa réponse (elle ne
//                   compte alors pas comme donnée pour passer à la suite)
//   correctionIndex, revealed, correctionInfo : correction en cours
//                   (l'hôte les met à jour au fil de l'audio de correction,
//                   tous les écrans suivent)
//   playback       : lecture d'un extrait (voir online/useOnlinePlayback),
//                   effacée à chaque changement d'étape.
//                   - son chez l'hôte : { kind: 'sample' | 'correction',
//                     questionId, startedAt, duration } tant que l'hôte joue
//                     l'extrait (effacé à l'arrêt), pour que tous les écrans
//                     affichent la progression ;
//                   - son sur chaque appareil : { kind, questionId, startsAt,
//                     duration } départ commun (horloge du serveur) choisi
//                     par l'hôte ; gardé après la fin (l'extrait a été joué).
//   ready/{kind}/{questionId}/{uid}: true quand l'extrait est chargé sur
//                   l'appareil du joueur (son sur chaque appareil) ← écrit
//                   par le joueur. Effacé à chaque changement d'étape.
//   hostSeen       : signal de vie de l'hôte (horloge du serveur), écrit
//                   toutes les 3 s tant que son écran est ouvert.
//   pausedAt       : début de la pause, posé par un joueur quand l'hôte est
//                   absent (déconnecté ou plus de signal de vie) : la partie
//                   est en pause jusqu'à son retour (voir
//                   usePauseWhenHostAbsent, resumeGame).
//   settings       : { timeLimit?, hostRole, audio } réglages choisis par
//                   l'hôte (voir gameConfig). hostRole 'gameMaster' : l'hôte
//                   anime sans répondre ni figurer au classement. audio
//                   'everyone' : le son sort sur chaque appareil (Remote).
//   timer          : { questionId, startedAt } compte à rebours de la question
//                   en cours (si limite de temps), lancé par l'hôte à la
//                   première lecture de l'extrait. Effacé à chaque
//                   changement d'étape.

import { useEffect, useRef, useState } from 'react';
import {
  get,
  onDisconnect,
  onValue,
  ref,
  remove,
  serverTimestamp,
  set,
  update,
} from 'firebase/database';
import { isPerQuestionCorrection, normalizeSettings } from '../config/gameConfig';
import { t } from '../i18n';
import { computeScoreForPlayer } from '../lib/checkAnswer';
import { createRound, getRoundQuestions } from '../lib/rounds';
import { db, ensureSignedIn } from './firebase';

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;

// Pas de lettres ambiguës (O/0, I/1/L) pour que le code se lise à voix haute
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const CODE_LENGTH = 4;

function randomCode() {
  let code = '';
  for (let i = 0; i < CODE_LENGTH; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
  }
  return code;
}

/** Nettoie un code tapé par un joueur ("k7 qf" → "K7QF"). */
export function normalizeCode(raw) {
  return String(raw ?? '')
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, CODE_LENGTH);
}

export function isValidCode(code) {
  return normalizeCode(code).length === CODE_LENGTH;
}

/**
 * Le pseudo est-il déjà pris par un autre joueur de la partie ?
 * (comparaison sans tenir compte des majuscules ni des espaces en trop)
 */
export function isNameTaken(players, name, ownUid = null) {
  const wanted = sanitizeName(name).toLowerCase();
  if (!wanted) return false;
  return Object.entries(players ?? {}).some(
    ([id, p]) => id !== ownUid && sanitizeName(p?.name).toLowerCase() === wanted
  );
}

/** Nettoie un pseudo (espaces, retours à la ligne, longueur). */
export function sanitizeName(raw) {
  return String(raw ?? '')
    .replace(/[\r\n\t]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 16);
}

const roomRef = (code) => ref(db, `rooms/${code}`);

// Ce qui est remis à zéro à chaque changement d'étape (question, phase…)
const STEP_RESET = { playback: null, timer: null, ready: null };

/** Réglages de la partie, complets (valeurs par défaut si absents). */
export function getRoomSettings(room) {
  return normalizeSettings(room?.settings);
}

/** L'hôte anime la partie sans y jouer ? */
export function isHostGameMaster(room) {
  return getRoomSettings(room).hostRole === 'gameMaster';
}

/** Le son des extraits sort-il sur chaque appareil (Remote) ? */
export function isAudioOnAllDevices(room) {
  return getRoomSettings(room).audio === 'everyone';
}

/** Partie en pause (hôte déconnecté) ? */
export function isRoomPaused(room) {
  return typeof room?.pausedAt === 'number';
}

/** Réglages tels qu'enregistrés dans Firebase (pas de null). */
function settingsForDb(settings) {
  const normalized = normalizeSettings(settings);
  return {
    hostRole: normalized.hostRole,
    stageLength: normalized.stageLength,
    // Absent = son chez l'hôte (parties créées avant le réglage)
    ...(normalized.audio !== 'host' && { audio: normalized.audio }),
    ...(normalized.timeLimit != null && { timeLimit: normalized.timeLimit }),
  };
}

/**
 * Crée une nouvelle partie et y inscrit l'hôte comme premier joueur.
 * Retourne le code de la partie.
 */
export async function createRoom(profile, settings) {
  const uid = await ensureSignedIn();

  // On tire des codes jusqu'à en trouver un libre (collision très rare)
  for (let attempt = 0; attempt < 10; attempt++) {
    const code = randomCode();
    const snapshot = await get(roomRef(code));
    if (snapshot.exists()) continue;

    await set(roomRef(code), {
      hostUid: uid,
      createdAt: serverTimestamp(),
      phase: 'lobby',
      settings: settingsForDb(settings),
      players: {
        [uid]: {
          name: sanitizeName(profile.name),
          avatarId: profile.avatarId,
          joinedAt: serverTimestamp(),
        },
      },
    });

    return code;
  }

  throw new Error(t('online.errors.createFailed'));
}

/** L'hôte modifie les réglages (depuis la salle d'attente). */
export async function updateSettings(code, settings) {
  await set(ref(db, `rooms/${code}/settings`), settingsForDb(settings));
}

/**
 * Inscrit (ou met à jour) le joueur courant dans une partie existante.
 * Lève une erreur lisible si la partie n'existe pas, est pleine
 * ou a déjà commencé.
 */
export async function joinRoom(code, profile) {
  const uid = await ensureSignedIn();
  const snapshot = await get(roomRef(code));

  if (!snapshot.exists()) {
    throw new Error(t('online.errors.notFound', { code }));
  }

  const room = snapshot.val();
  const players = room.players ?? {};
  const alreadyIn = !!players[uid];

  if (!alreadyIn) {
    if (room.phase !== 'lobby') {
      throw new Error(t('online.errors.started'));
    }
    if (countCompetitors(room, players) >= MAX_PLAYERS) {
      throw new Error(t('online.errors.full'));
    }
  }

  // Deux joueurs ne peuvent pas avoir le même pseudo (l'avatar, si)
  if (isNameTaken(players, profile.name, uid)) {
    throw new Error(t('online.errors.nameTaken', { name: sanitizeName(profile.name) }));
  }

  await set(ref(db, `rooms/${code}/players/${uid}`), {
    name: sanitizeName(profile.name),
    avatarId: profile.avatarId,
    joinedAt: alreadyIn ? players[uid].joinedAt : serverTimestamp(),
  });
}

/**
 * Le joueur courant quitte la partie.
 * En salle d'attente, il est retiré de la liste. Une fois la partie
 * commencée, il reste inscrit (ses points restent au classement) et
 * apparaît simplement hors ligne ; il peut revenir avec le même lien.
 */
export async function leaveRoom(code) {
  const uid = await ensureSignedIn();
  await remove(ref(db, `rooms/${code}/presence/${uid}`));

  const phase = (await get(ref(db, `rooms/${code}/phase`))).val();
  if (phase === 'lobby') {
    await remove(ref(db, `rooms/${code}/players/${uid}`));
  }
}

/** L'hôte retire un joueur de la salle d'attente. */
export async function kickPlayer(code, playerUid) {
  await update(roomRef(code), {
    [`players/${playerUid}`]: null,
    [`presence/${playerUid}`]: null,
  });
}

/** L'hôte fait passer la partie à l'étape suivante. */
export async function setPhase(code, phase, extra = {}) {
  await update(roomRef(code), { phase, ...STEP_RESET, ...extra });
}

// ---------- Limite de temps ----------

/** L'hôte lance le compte à rebours de la question (première lecture). */
export async function startQuestionTimer(code, questionId) {
  await set(ref(db, `rooms/${code}/timer`), {
    questionId,
    startedAt: serverTimestamp(),
  });
}

/**
 * Fin du compte à rebours de cette question (ms, horloge du serveur),
 * ou null : pas de limite de temps, pas encore démarré, ou partie en
 * pause (le temps écoulé pendant la pause est rendu à la reprise).
 */
export function getTimerEndsAt(room, questionId) {
  if (isRoomPaused(room)) return null;
  const { timeLimit } = getRoomSettings(room);
  const timer = room?.timer;
  if (timeLimit == null || !timer || timer.questionId !== questionId) return null;
  if (typeof timer.startedAt !== 'number') return null;
  return timer.startedAt + timeLimit * 1000;
}

// ---------- Lecture des extraits (diffusée par l'hôte) ----------

/** L'hôte signale le début d'une lecture (durée en secondes). */
export async function startPlayback(code, { kind, questionId, duration }) {
  await set(ref(db, `rooms/${code}/playback`), {
    kind,
    questionId,
    duration,
    startedAt: serverTimestamp(),
  });
}

/** L'hôte signale la fin (ou l'arrêt) de la lecture. */
export async function stopPlayback(code) {
  await remove(ref(db, `rooms/${code}/playback`));
}

/**
 * Son sur chaque appareil : l'hôte fixe le départ commun de la lecture
 * (startsAt : ms, horloge du serveur, un peu dans le futur pour que
 * chaque appareil ait le temps de recevoir l'ordre).
 */
export async function schedulePlayback(code, { kind, questionId, duration, startsAt }) {
  await set(ref(db, `rooms/${code}/playback`), { kind, questionId, duration, startsAt });
}

/** Son sur chaque appareil : l'extrait est chargé sur l'appareil du joueur. */
export async function markReady(code, kind, questionId) {
  const uid = await ensureSignedIn();
  await set(ref(db, `rooms/${code}/ready/${kind}/${questionId}/${uid}`), true);
}

/** Joueurs dont l'appareil a chargé cet extrait : { [uid]: true } */
export function getReadyFor(room, kind, questionId) {
  return room?.ready?.[kind]?.[questionId] ?? {};
}

/** Lecture en cours pour cet extrait, ou null. */
export function getPlaybackFor(room, kind, questionId) {
  const playback = room?.playback;
  if (!playback || playback.kind !== kind || playback.questionId !== questionId) {
    return null;
  }
  return playback;
}

/**
 * Écart entre l'horloge de cet appareil et celle du serveur (ms),
 * pour calculer où en est la lecture lancée par l'hôte.
 */
export function useServerTimeOffset() {
  const [offset, setOffset] = useState(0);
  useEffect(
    () =>
      onValue(ref(db, '.info/serverTimeOffset'), (snapshot) => {
        setOffset(snapshot.val() ?? 0);
      }),
    []
  );
  return offset;
}

// ---------- Manches et questions ----------

/** Difficulté de la dernière manche lancée, ou null. */
export function getLastRoundDifficulty(room) {
  return room?.rounds?.[room?.roundId]?.difficulty ?? null;
}

/** Questions d'une manche de la partie (la manche en cours par défaut). */
export function getRoomRoundQuestions(room, roundId = room?.roundId) {
  return getRoundQuestions(room?.rounds?.[roundId]);
}

/** Question en cours (données complètes : audio, cover, réponse…). */
export function getCurrentQuestion(room) {
  const questions = getRoomRoundQuestions(room);
  return questions[room?.questionIndex ?? -1] ?? null;
}

/** Réponses déjà envoyées pour la question en cours : { [uid]: { artist, song } } */
export function getCurrentAnswers(room) {
  if (!room?.roundId || !room?.questionId) return {};
  return room.answers?.[room.roundId]?.[room.questionId] ?? {};
}

/**
 * L'hôte lance un stage : ses questions sont tirées sur son appareil
 * (selon les réglages, la difficulté choisie et son historique), puis
 * partagées avec tous.
 */
export async function startStage(code, room, stageId, difficulty) {
  const round = createRound(stageId, getRoomSettings(room), difficulty);
  if (!round) return;

  await update(roomRef(code), {
    phase: 'question',
    stageId,
    roundId: round.id,
    [`rounds/${round.id}`]: {
      stageId,
      difficulty: round.difficulty,
      questionIds: round.questionIds,
    },
    questionIndex: 0,
    questionId: round.questionIds[0],
    ...STEP_RESET,
  });
}

/** L'hôte revient à la question précédente (les réponses sont conservées). */
export async function goToPreviousQuestion(code, room) {
  const questions = getRoomRoundQuestions(room);
  const prevIndex = (room.questionIndex ?? 0) - 1;
  if (prevIndex < 0 || !questions[prevIndex]) return;

  await update(roomRef(code), {
    questionIndex: prevIndex,
    questionId: questions[prevIndex].id,
    ...STEP_RESET,
  });
}

/** L'hôte quitte une partie en cours : elle se termine pour tout le monde. */
export async function endGame(code) {
  await update(roomRef(code), { phase: 'closed', ...STEP_RESET });
}

/**
 * L'hôte passe à la suite : correction de cette question (correction par
 * question), sinon question suivante ou fin de manche.
 */
export async function goToNextQuestion(code, room) {
  const questions = getRoomRoundQuestions(room);
  const nextIndex = (room.questionIndex ?? 0) + 1;

  if (isPerQuestionCorrection()) {
    await update(roomRef(code), {
      phase: 'correction',
      correctionIndex: room.questionIndex ?? 0,
      revealed: false,
      correctionInfo: '',
      ...STEP_RESET,
    });
  } else if (nextIndex < questions.length) {
    await update(roomRef(code), {
      questionIndex: nextIndex,
      questionId: questions[nextIndex].id,
      ...STEP_RESET,
    });
  } else {
    await update(roomRef(code), { phase: 'stageEnd', ...STEP_RESET });
  }
}

/**
 * Envoie (ou remplace) la réponse du joueur courant à la question en cours.
 * Une réponse vide (artist et song vides) = "I don't know".
 */
export async function submitAnswer(code, room, answer) {
  const uid = await ensureSignedIn();
  await set(
    ref(db, `rooms/${code}/answers/${room.roundId}/${room.questionId}/${uid}`),
    {
      artist: String(answer.artist ?? '').trim().slice(0, 100),
      song: String(answer.song ?? '').trim().slice(0, 100),
    }
  );
}

/**
 * Le joueur rouvre sa réponse pour la modifier : elle reste enregistrée
 * (elle compte si l'hôte passe quand même à la suite) mais n'est plus
 * considérée comme donnée tant qu'il ne l'a pas renvoyée.
 */
export async function startEditingAnswer(code, room, answer) {
  const uid = await ensureSignedIn();
  await set(
    ref(db, `rooms/${code}/answers/${room.roundId}/${room.questionId}/${uid}`),
    {
      artist: String(answer?.artist ?? ''),
      song: String(answer?.song ?? ''),
      editing: true,
    }
  );
}

/** Réponse donnée et validée (pas en cours de modification). */
export function isAnswerFinal(answer) {
  return !!answer && !answer.editing;
}

// ---------- Correction et scores ----------

/** Question en cours de correction. */
export function getCorrectionQuestion(room) {
  const questions = getRoomRoundQuestions(room);
  return questions[room?.correctionIndex ?? -1] ?? null;
}

/** Réponses de tous les joueurs à une question donnée de la manche en cours. */
export function getAnswersFor(room, questionId) {
  return room?.answers?.[room?.roundId]?.[questionId] ?? {};
}

/**
 * Points par joueur : { [uid]: number }.
 * Sans roundId → total de toutes les manches jouées dans la partie.
 */
export function computeScores(room, players, roundId = null) {
  const scores = {};
  players.forEach((p) => {
    scores[p.id] = 0;
  });

  const roundIds = roundId ? [roundId] : Object.keys(room?.rounds ?? {});

  roundIds.forEach((rid) => {
    getRoomRoundQuestions(room, rid).forEach((question) => {
      const answers = room?.answers?.[rid]?.[question.id] ?? {};
      players.forEach((p) => {
        scores[p.id] += computeScoreForPlayer(answers[p.id], question);
      });
    });
  });

  return scores;
}

/** L'hôte lance la correction de la manche. */
export async function startCorrection(code) {
  await update(roomRef(code), {
    phase: 'correction',
    correctionIndex: 0,
    revealed: false,
    correctionInfo: '',
    playback: null,
    ready: null,
  });
}

/**
 * L'hôte passe à la suite : question suivante (correction par question),
 * sinon correction suivante, ou scores de la manche après la dernière.
 */
export async function goToNextCorrection(code, room) {
  const questions = getRoomRoundQuestions(room);
  const nextIndex = (room.correctionIndex ?? 0) + 1;

  if (nextIndex >= questions.length) {
    await update(roomRef(code), { phase: 'stageScore', ...STEP_RESET });
  } else if (isPerQuestionCorrection()) {
    await update(roomRef(code), {
      phase: 'question',
      questionIndex: nextIndex,
      questionId: questions[nextIndex].id,
      ...STEP_RESET,
    });
  } else {
    await update(roomRef(code), {
      correctionIndex: nextIndex,
      revealed: false,
      correctionInfo: '',
      playback: null,
      ready: null,
    });
  }
}

/** L'hôte diffuse l'avancement de la correction (texte bpm/pitch, révélation). */
export async function updateCorrection(code, changes) {
  await update(roomRef(code), changes);
}

/** L'hôte relance une partie avec les mêmes joueurs (scores remis à zéro). */
export async function playAgain(code) {
  // Retour à la salle d'attente : les joueurs restent, d'autres peuvent
  // rejoindre, et l'hôte peut changer les réglages
  await update(roomRef(code), {
    phase: 'lobby',
    pausedAt: null,
    answers: null,
    rounds: null,
    roundId: null,
    stageId: null,
    questionIndex: null,
    questionId: null,
    correctionIndex: null,
    revealed: null,
    correctionInfo: null,
    ...STEP_RESET,
  });
}

/**
 * Suit une partie en temps réel.
 * Retourne { uid, room, loading, error } :
 *  - room === null si la partie n'existe pas (ou plus)
 */
export function useRoom(code) {
  const [state, setState] = useState({
    uid: null,
    room: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!code) return undefined;

    let unsubscribe = () => {};
    let cancelled = false;

    ensureSignedIn()
      .then((uid) => {
        if (cancelled) return;
        unsubscribe = onValue(
          roomRef(code),
          (snapshot) => {
            setState({
              uid,
              room: snapshot.exists() ? snapshot.val() : null,
              loading: false,
              error: null,
            });
          },
          (error) => {
            setState((prev) => ({ ...prev, loading: false, error }));
          }
        );
      })
      .catch((error) => {
        if (!cancelled) {
          setState((prev) => ({ ...prev, loading: false, error }));
        }
      });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [code]);

  return state;
}

/**
 * Signale que ce joueur est connecté tant que l'écran est ouvert.
 * Firebase efface automatiquement le marqueur si la connexion est perdue
 * (onglet fermé, téléphone verrouillé, réseau coupé), et on le remet
 * dès que la connexion revient.
 */
export function usePresence(code, uid, enabled) {
  useEffect(() => {
    if (!code || !uid || !enabled) return undefined;

    const presenceRef = ref(db, `rooms/${code}/presence/${uid}`);
    const connectedRef = ref(db, '.info/connected');

    const unsubscribe = onValue(connectedRef, (snapshot) => {
      if (snapshot.val() !== true) return;
      onDisconnect(presenceRef)
        .remove()
        .then(() => set(presenceRef, true))
        .catch(() => {});
    });

    return () => {
      unsubscribe();
      onDisconnect(presenceRef).cancel().catch(() => {});
      remove(presenceRef).catch(() => {});
    };
  }, [code, uid, enabled]);
}

/**
 * Cet appareil est-il connecté à Firebase ? null tant que la première
 * connexion n'est pas établie (ne pas confondre avec une perte de réseau).
 */
export function useConnected() {
  const [connected, setConnected] = useState(null);
  useEffect(
    () =>
      onValue(ref(db, '.info/connected'), (snapshot) => {
        const value = snapshot.val() === true;
        // Avant la première connexion, Firebase répond "false" : on attend
        setConnected((prev) => (value ? true : prev === null ? null : false));
      }),
    []
  );
  return connected;
}

/** Intervalle du signal de vie de l'hôte (ms). */
const HOST_HEARTBEAT_MS = 3000;
/** Sans signal de vie depuis ce délai, l'hôte est considéré absent (ms). */
export const HOST_TIMEOUT_MS = 10000;
/** L'hôte doit être absent depuis ce délai avant la pause (ms) : un simple
 *  rechargement de page ne met pas la partie en pause. */
const HOST_ABSENCE_GRACE_MS = 3000;

/**
 * Signal de vie de l'hôte : tant que son écran est ouvert et connecté, il
 * écrit hostSeen (horloge du serveur) toutes les HOST_HEARTBEAT_MS. Un
 * téléphone verrouillé ou une application en arrière-plan ne l'écrit plus :
 * les joueurs voient l'hôte absent bien avant que Firebase ne détecte la
 * coupure (ce qui peut prendre une minute).
 */
export function useHostHeartbeat(code, isHost) {
  const connected = useConnected();
  useEffect(() => {
    if (!code || !isHost || connected !== true) return undefined;
    const seenRef = ref(db, `rooms/${code}/hostSeen`);
    const beat = () => set(seenRef, serverTimestamp()).catch(() => {});
    beat();
    const interval = setInterval(beat, HOST_HEARTBEAT_MS);
    return () => clearInterval(interval);
  }, [code, isHost, connected]);
  return connected;
}

/**
 * L'hôte est-il absent ? (déconnecté selon Firebase, ou plus de signal de
 * vie depuis HOST_TIMEOUT_MS). serverNow : Date.now() + offset.
 */
export function isHostAbsent(room, serverNow) {
  if (!room?.hostUid) return false;
  if (!room.presence?.[room.hostUid]) return true;
  const seen = room.hostSeen;
  return typeof seen === 'number' && serverNow - seen > HOST_TIMEOUT_MS;
}

/**
 * Chez les joueurs : met la partie en pause quand l'hôte est absent depuis
 * HOST_ABSENCE_GRACE_MS. La pause part de son dernier signal de vie : le
 * temps perdu depuis sera rendu à la reprise (voir resumeGame). Le premier
 * joueur qui la pose gagne, les règles Firebase refusent les suivants.
 *  - enabled : joueur inscrit (pas l'hôte), partie en cours
 */
export function usePauseWhenHostAbsent(code, room, offset, enabled) {
  const absentSinceRef = useRef(null);
  const roomRef_ = useRef(room);
  roomRef_.current = room;

  useEffect(() => {
    if (!code || !enabled) return undefined;
    const check = () => {
      const current = roomRef_.current;
      if (!current || isRoomPaused(current)) {
        absentSinceRef.current = null;
        return;
      }
      const now = Date.now();
      if (!isHostAbsent(current, now + offset)) {
        absentSinceRef.current = null;
        return;
      }
      if (absentSinceRef.current == null) absentSinceRef.current = now;
      if (now - absentSinceRef.current < HOST_ABSENCE_GRACE_MS) return;
      absentSinceRef.current = null;
      const seen = current.hostSeen;
      set(
        ref(db, `rooms/${code}/pausedAt`),
        typeof seen === 'number' ? seen : serverTimestamp()
      ).catch(() => {});
    };
    check();
    const interval = setInterval(check, 1000);
    return () => clearInterval(interval);
  }, [code, offset, enabled]);
}

/**
 * L'hôte reprend une partie en pause :
 *  - le compte à rebours est décalé de la durée de la pause (on rend aux
 *    joueurs le temps perdu) ;
 *  - un extrait joué sur chaque appareil qui était en cours est effacé :
 *    il sera relancé pour tout le monde (voir useOnlinePlayback).
 *  - offset : écart avec l'horloge du serveur (useServerTimeOffset)
 */
export async function resumeGame(code, room, offset = 0) {
  if (!isRoomPaused(room)) return;
  const now = Date.now() + offset;
  const pauseMs = Math.max(0, now - room.pausedAt);
  // Signal de vie rafraîchi tout de suite : sinon les joueurs, voyant
  // encore l'ancien, remettraient la partie en pause
  const changes = { pausedAt: null, hostSeen: serverTimestamp() };

  // Seulement si le temps n'était pas déjà écoulé au moment de la pause
  const startedAt = room.timer?.startedAt;
  const { timeLimit } = getRoomSettings(room);
  if (
    typeof startedAt === 'number' &&
    timeLimit != null &&
    startedAt + timeLimit * 1000 > room.pausedAt
  ) {
    // Jamais dans le futur (refusé par les règles Firebase)
    changes['timer/startedAt'] = Math.min(startedAt + pauseMs, now - 1000);
  }

  const playback = room.playback;
  if (
    typeof playback?.startsAt === 'number' &&
    room.pausedAt < playback.startsAt + (playback.duration ?? 0) * 1000
  ) {
    changes.playback = null;
  }

  await update(roomRef(code), changes);
}

/** Nombre de joueurs qui répondent (sans l'hôte s'il est maître du jeu). */
function countCompetitors(room, playersById) {
  const gameMaster = isHostGameMaster(room);
  return Object.keys(playersById ?? {}).filter(
    (id) => !(gameMaster && id === room?.hostUid)
  ).length;
}

/**
 * Joueurs qui répondent et figurent au classement : tous, sauf l'hôte
 * s'il est maître du jeu. `players` : voir getPlayerList.
 */
export function getCompetitors(room, players) {
  if (!isHostGameMaster(room)) return players;
  return players.filter((p) => !p.isHost);
}

/**
 * Liste des joueurs triée par ordre d'arrivée, avec leur état de connexion.
 */
export function getPlayerList(room) {
  const players = room?.players ?? {};
  const presence = room?.presence ?? {};
  const gameMaster = isHostGameMaster(room);

  return Object.entries(players)
    .map(([id, p]) => ({
      id,
      name: p.name,
      avatarId: p.avatarId,
      joinedAt: typeof p.joinedAt === 'number' ? p.joinedAt : 0,
      isHost: id === room?.hostUid,
      isGameMaster: gameMaster && id === room?.hostUid,
      isConnected: !!presence[id],
    }))
    .sort((a, b) => a.joinedAt - b.joinedAt);
}
