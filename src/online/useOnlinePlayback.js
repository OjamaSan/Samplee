// src/online/useOnlinePlayback.js
//
// Lecture d'un extrait (question ou correction) en mode en ligne, selon le
// réglage audio de la partie (voir gameConfig, AUDIO_MODES) :
//
//  - 'host' (Same room) : le son ne sort que chez l'hôte ; il diffuse le
//    début et la durée de sa lecture, et chaque écran affiche la même
//    barre de progression.
//
//  - 'everyone' (Remote) : le son sort sur chaque appareil, au même instant.
//      1. à l'ouverture de l'étape, chaque appareil charge l'extrait et le
//         signale (ready) ;
//      2. quand tous les joueurs connectés sont prêts, ou au bout de
//         PRELOAD_MAX_MS, l'hôte fixe un départ commun (startsAt, horloge du
//         serveur) un peu dans le futur ;
//      3. chaque appareil programme la lecture à startsAt, corrigé de
//         l'écart entre son horloge et celle du serveur (voir
//         lib/syncedAudio). Un joueur qui arrive en cours de lecture la
//         rejoint à la bonne position.
//    Les joueurs n'ont ni lecture ni arrêt : seul l'hôte peut relancer
//    l'extrait, pour tout le monde, avec le même mécanisme.
//
// Les deux modes renvoient la même chose, pour que les écrans n'aient pas
// à s'en soucier :
//   { isPlaying, progress, startedAt, duration, status, playedToEnd,
//     hasPlayed, waiting, play, stop, stopLocal, needsUnlock, unlock }
//  - startedAt : début de la lecture en cours sur l'horloge de cet appareil,
//    ou null
//  - status : { playing, currentTime, didJustFinish } position de lecture
//    (étapes de la correction diffusées par l'hôte)
//  - playedToEnd : l'extrait est allé jusqu'au bout (lance le compte à
//    rebours de la question)
//  - hasPlayed : l'extrait a déjà été lancé au moins une fois
//  - waiting : son sur chaque appareil, lecture pas encore lancée
//    (préchargement en cours)
//  - play / stop : chez l'hôte seulement (undefined ailleurs)
//  - stopLocal : coupe le son sur cet appareil (en quittant l'étape)
//  - needsUnlock / unlock : le navigateur n'a pas encore autorisé le son
//    (page rechargée, aucun appui depuis) ; unlock à appeler sur un appui

import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { usePlayStartTime } from '../components/RevealCountdown';
import {
  useAutoPlayOnce,
  usePlaybackProgress,
  useSamplePlayedToEnd,
  useSamplePlayer,
} from '../lib/samplePlayback';
import { useSyncedAudio } from '../lib/syncedAudio';
import {
  getPlaybackFor,
  getPlayerList,
  getReadyFor,
  isRoomPaused,
  markReady,
  schedulePlayback,
  startPlayback,
  stopPlayback,
  useConnected,
  useServerTimeOffset,
} from './roomApi';

/** Attente maximale des appareils qui chargent l'extrait (ms). */
const PRELOAD_MAX_MS = 6000;
/** Délai entre l'ordre de l'hôte et le départ commun (ms). */
const START_LEAD_MS = 1500;
/** Relance par l'hôte : les extraits sont déjà chargés partout. */
const RESTART_LEAD_MS = 800;
/** Rafraîchissement de la position de lecture (étapes de correction, ms). */
const POSITION_TICK_MS = 250;

/**
 * - source : extrait (require)
 * - kind : 'sample' | 'correction'
 * - audioOnAll : le son sort sur chaque appareil (isAudioOnAllDevices)
 * - autoStart : l'hôte lance la lecture tout seul (son chez l'hôte : dès
 *   que l'extrait est chargé ; sur chaque appareil : dès que tous les
 *   appareils sont prêts)
 */
export function useOnlinePlayback({
  code,
  room,
  isHost,
  kind,
  questionId,
  source,
  audioOnAll = false,
  autoStart = false,
}) {
  const offset = useServerTimeOffset();
  const common = { code, room, isHost, kind, questionId, source, offset, autoStart };
  const hostAudio = useHostAudioPlayback({ ...common, enabled: !audioOnAll });
  const synced = useSyncedPlayback({ ...common, enabled: audioOnAll });
  return audioOnAll ? synced : hostAudio;
}

// ---------- Son chez l'hôte (Same room) ----------

function useHostAudioPlayback({
  code,
  room,
  isHost,
  kind,
  questionId,
  source,
  offset,
  autoStart,
  enabled,
}) {
  const player = useSamplePlayer(enabled && isHost ? source : null);
  useAutoPlayOnce(player, enabled && isHost && autoStart);

  // ---- Hôte : diffuse le début et la fin de sa lecture ----
  const broadcastingRef = useRef(false);
  const hostPlaying = enabled && isHost && player.isPlaying;

  useEffect(() => {
    if (!enabled || !isHost) return;
    if (hostPlaying && !broadcastingRef.current) {
      broadcastingRef.current = true;
      startPlayback(code, { kind, questionId, duration: player.duration }).catch(
        () => {}
      );
    } else if (!hostPlaying && broadcastingRef.current) {
      broadcastingRef.current = false;
      stopPlayback(code).catch(() => {});
    }
  }, [enabled, isHost, hostPlaying, code, kind, questionId, player.duration]);

  // ---- Autres joueurs : suivent la lecture diffusée ----
  const playback = !enabled || isHost ? null : getPlaybackFor(room, kind, questionId);
  const startedAt = typeof playback?.startedAt === 'number' ? playback.startedAt : null;
  const remoteDuration = playback?.duration ?? 0;

  const elapsed = startedAt != null ? (Date.now() + offset - startedAt) / 1000 : 0;
  const [remoteEnded, setRemoteEnded] = useState(false);

  // Si l'hôte perd la connexion pendant la lecture, la barre
  // s'arrête d'elle-même une fois l'extrait terminé.
  useEffect(() => {
    setRemoteEnded(false);
    if (startedAt == null || !(remoteDuration > 0)) return undefined;
    const remainingMs = (remoteDuration - elapsed) * 1000;
    if (remainingMs <= 0) {
      setRemoteEnded(true);
      return undefined;
    }
    const timer = setTimeout(() => setRemoteEnded(true), remainingMs + 1500);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startedAt, remoteDuration]);

  const remotePlaying = startedAt != null && remoteDuration > 0 && !remoteEnded;

  const isPlaying = isHost ? hostPlaying : remotePlaying;
  const progress = usePlaybackProgress({
    playing: enabled && isPlaying,
    duration: isHost ? player.duration : remoteDuration,
    elapsed: isHost ? 0 : elapsed,
    syncKey: isHost ? null : startedAt,
  });

  const hostStartedAt = usePlayStartTime(hostPlaying);
  const localStartedAt = isHost
    ? hostStartedAt
    : remotePlaying
      ? startedAt - offset
      : null;

  // Seul l'hôte entend l'extrait : c'est sa lecture qui compte
  const playedToEnd = useSamplePlayedToEnd(player);
  const hasPlayed = useLatch(isPlaying);

  return {
    isPlaying,
    progress,
    startedAt: localStartedAt,
    duration: isHost ? player.duration : remoteDuration,
    status: player.status,
    playedToEnd: isHost && playedToEnd,
    hasPlayed,
    waiting: false,
    play: isHost ? player.play : undefined,
    stop: isHost ? player.stop : undefined,
    stopLocal: player.stop,
    needsUnlock: false,
    unlock: NOOP,
  };
}

// ---------- Son sur chaque appareil (Remote) ----------

function useSyncedPlayback({
  code,
  room,
  isHost,
  kind,
  questionId,
  source,
  offset,
  autoStart,
  enabled,
}) {
  const audio = useSyncedAudio(enabled ? source : null);
  const audioRef = useRef(audio);
  audioRef.current = audio;

  const playback = enabled ? getPlaybackFor(room, kind, questionId) : null;
  const startsAt = typeof playback?.startsAt === 'number' ? playback.startsAt : null;
  const duration = playback?.duration > 0 ? playback.duration : audio.duration;
  const paused = isRoomPaused(room);
  const connected = useConnected();

  // Début et fin de la lecture sur l'horloge de cet appareil
  const startLocal = startsAt != null ? startsAt - offset : null;
  const endLocal = startLocal != null && duration > 0 ? startLocal + duration * 1000 : null;

  // ---- 1. Préchargement : on signale que l'extrait est prêt ----
  useEffect(() => {
    if (!enabled || !audio.isLoaded) return;
    markReady(code, kind, questionId).catch(() => {});
  }, [enabled, audio.isLoaded, code, kind, questionId]);

  // ---- 2. Hôte : départ commun quand tout le monde est prêt ----
  const ready = enabled ? getReadyFor(room, kind, questionId) : {};
  const listeners = enabled ? getPlayerList(room).filter((p) => p.isConnected) : [];
  const allReady = listeners.length > 0 && listeners.every((p) => ready[p.id]);

  const [preloadTimedOut, setPreloadTimedOut] = useState(false);
  useEffect(() => {
    setPreloadTimedOut(false);
    if (!enabled || !isHost) return undefined;
    const timer = setTimeout(() => setPreloadTimedOut(true), PRELOAD_MAX_MS);
    return () => clearTimeout(timer);
  }, [enabled, isHost, kind, questionId]);

  const schedule = useCallback(
    (leadMs) =>
      schedulePlayback(code, {
        kind,
        questionId,
        duration: audioRef.current.duration,
        startsAt: Math.round(Date.now() + offset + leadMs),
      }),
    [code, kind, questionId, offset]
  );

  // Un ordre de départ à la fois ; à nouveau possible si la lecture est
  // effacée (reprise après une pause)
  const schedulingRef = useRef(false);
  useEffect(() => {
    if (startsAt != null) schedulingRef.current = false;
  }, [startsAt]);

  const canSchedule =
    enabled && isHost && connected === true && !paused && audio.duration > 0;

  useEffect(() => {
    if (!canSchedule || !autoStart || startsAt != null || schedulingRef.current) return;
    if (!allReady && !preloadTimedOut) return;
    schedulingRef.current = true;
    schedule(START_LEAD_MS).catch(() => {
      schedulingRef.current = false;
    });
  }, [canSchedule, autoStart, startsAt, allReady, preloadTimedOut, schedule]);

  // ---- 3. Lecture : départ à l'heure commune, partout ----
  // Re-rendu au début et à la fin prévus, et régulièrement pendant la
  // lecture (position, pour les étapes de la correction)
  const [, rerender] = useReducer((x) => x + 1, 0);
  useEffect(() => {
    if (startLocal == null) return undefined;
    const now = Date.now();
    const timers = [];
    if (startLocal > now) timers.push(setTimeout(rerender, startLocal - now));
    if (endLocal != null && endLocal > now) {
      timers.push(setTimeout(rerender, endLocal - now + 50));
    }
    return () => timers.forEach(clearTimeout);
  }, [startLocal, endLocal]);

  const now = Date.now();
  const isPlaying =
    !paused && startLocal != null && endLocal != null && now >= startLocal && now < endLocal;
  const playedToEnd = endLocal != null && now >= endLocal;
  const elapsed = startLocal != null ? Math.max(0, (now - startLocal) / 1000) : 0;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const interval = setInterval(rerender, POSITION_TICK_MS);
    return () => clearInterval(interval);
  }, [isPlaying]);

  // Programmation de la lecture sur cet appareil (le lecteur attend
  // l'extrait ou l'autorisation du navigateur si besoin, et rejoint alors
  // la lecture à la bonne position)
  useEffect(() => {
    const player = audioRef.current;
    if (startLocal == null || paused || (endLocal != null && Date.now() >= endLocal)) {
      player.stop();
      return undefined;
    }
    player.playAt(startLocal);
    return () => audioRef.current.stop();
  }, [startLocal, endLocal, paused, audio.isLoaded]);

  const progress = usePlaybackProgress({
    playing: isPlaying,
    duration,
    elapsed,
    syncKey: startsAt,
  });

  // Hôte : lancer sans attendre les retardataires, ou relancer pour tous
  const play = useCallback(() => {
    if (schedulingRef.current) return;
    schedulingRef.current = true;
    schedule(startsAt == null ? START_LEAD_MS : RESTART_LEAD_MS).catch(() => {
      schedulingRef.current = false;
    });
  }, [schedule, startsAt]);

  const stopLocal = useCallback(() => audioRef.current.stop(), []);

  return {
    isPlaying,
    progress,
    startedAt: isPlaying ? startLocal : null,
    duration,
    status: { playing: isPlaying, currentTime: elapsed, didJustFinish: playedToEnd },
    playedToEnd,
    hasPlayed: startsAt != null,
    waiting: startsAt == null,
    play: canSchedule ? play : undefined,
    stop: undefined,
    stopLocal,
    needsUnlock: enabled && !audio.canPlay && startLocal != null && !playedToEnd,
    unlock: audio.unlock,
  };
}

function NOOP() {}

/** Devient vrai la première fois que `value` est vrai, et le reste. */
function useLatch(value) {
  const [latched, setLatched] = useState(!!value);
  useEffect(() => {
    if (value) setLatched(true);
  }, [value]);
  return latched || !!value;
}
