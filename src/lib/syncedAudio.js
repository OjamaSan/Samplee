// src/lib/syncedAudio.js
//
// Lecteur pour la lecture synchronisée (son sur chaque appareil, Remote) :
// l'extrait doit partir à une heure donnée, sans action du joueur.
//
//  - Web : Web Audio API. Les navigateurs mobiles exigent un geste de
//    l'utilisateur pour chaque nouvel élément <audio> ; un AudioContext,
//    lui, n'a besoin d'être débloqué qu'une fois (au premier appui, où que
//    ce soit dans l'app), puis peut jouer tous les extraits suivants. Les
//    extraits sont décodés à l'avance et démarrent à l'instant exact
//    demandé, sur l'horloge audio : pas de dérive, donc pas de recalage.
//  - Natif : expo-audio (pas de restriction de lecture automatique).

import { Asset } from 'expo-asset';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { useSamplePlayer } from './samplePlayback';

const IS_WEB = Platform.OS === 'web';

// ---------- Contexte audio partagé (web) ----------

let context = null;
const stateListeners = new Set();
const UNLOCK_EVENTS = ['pointerdown', 'touchend', 'keydown', 'click'];

/** Débloque le son (web) : à appeler pendant un appui de l'utilisateur. */
export function unlockAudio() {
  handleUnlockGesture();
}

function handleUnlockGesture() {
  if (!context) return;
  if (context.state !== 'running') context.resume().catch(() => {});
  // iOS : un son (même vide) joué pendant le geste débloque le contexte
  try {
    const buffer = context.createBuffer(1, 1, 22050);
    const node = context.createBufferSource();
    node.buffer = buffer;
    node.connect(context.destination);
    node.start(0);
  } catch {
    // contexte indisponible
  }
}

/**
 * Contexte audio de l'app (web), créé au premier appel. Écoute les gestes
 * de l'utilisateur pour se débloquer dès que possible : à appeler tôt
 * (voir app/_layout.tsx) pour que le premier appui suffise.
 */
export function getAudioContext() {
  if (!IS_WEB || typeof window === 'undefined') return null;
  if (context) return context;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;

  context = new AudioContextClass();
  // iOS : jouer même si le téléphone est en mode silencieux
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'playback';
  } catch {
    // API absente
  }
  const updateListeners = () => {
    const running = context.state === 'running';
    UNLOCK_EVENTS.forEach((event) => {
      if (running) window.removeEventListener(event, handleUnlockGesture, true);
      else window.addEventListener(event, handleUnlockGesture, true);
    });
    stateListeners.forEach((listener) => listener(context.state));
  };
  context.onstatechange = updateListeners;
  updateListeners();
  return context;
}

/** Le son peut-il sortir (contexte débloqué) ? Suit les changements. */
function useAudioRunning() {
  const [running, setRunning] = useState(() => {
    const ctx = getAudioContext();
    return !ctx || ctx.state === 'running';
  });
  useEffect(() => {
    const ctx = getAudioContext();
    if (!ctx) return undefined;
    const listener = (state) => setRunning(state === 'running');
    stateListeners.add(listener);
    listener(ctx.state);
    return () => stateListeners.delete(listener);
  }, []);
  return running;
}

// ---------- Extraits décodés (web) ----------

const bufferCache = new Map(); // uri → Promise<AudioBuffer>

/** Extrait décodé (web), mis en cache : Promise<AudioBuffer>. */
export function loadBuffer(source) {
  const ctx = getAudioContext();
  const uri = Asset.fromModule(source).uri;
  if (!bufferCache.has(uri)) {
    const promise = fetch(uri)
      .then((response) => response.arrayBuffer())
      // Ancien Safari : decodeAudioData n'accepte que des callbacks
      .then((data) => new Promise((resolve, reject) => ctx.decodeAudioData(data, resolve, reject)));
    promise.catch(() => bufferCache.delete(uri));
    bufferCache.set(uri, promise);
  }
  return bufferCache.get(uri);
}

// ---------- Lecteur synchronisé ----------

/**
 * Lecteur d'un extrait à lancer à une heure donnée.
 * Retourne { isLoaded, duration, isPlaying, canPlay, playAt, stop, unlock } :
 *  - playAt(startMs) : lecture qui commence (ou a commencé) à startMs,
 *    horloge de cet appareil (Date.now) ; en retard, on la rejoint à la
 *    bonne position
 *  - canPlay : faux tant que le navigateur n'a pas autorisé le son (aucun
 *    appui depuis l'ouverture de la page) ; unlock() à appeler sur un appui
 */
export function useSyncedAudio(source) {
  const web = useWebSyncedAudio(IS_WEB ? source : null);
  const native = useNativeSyncedAudio(IS_WEB ? null : source);
  return IS_WEB ? web : native;
}

function useWebSyncedAudio(source) {
  const [buffer, setBuffer] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const running = useAudioRunning();
  const nodeRef = useRef(null);
  const nodeStartRef = useRef(null); // heure de départ de la lecture en cours
  const startRef = useRef(null); // dernière heure de départ demandée

  useEffect(() => {
    setBuffer(null);
    if (!source || !getAudioContext()) return undefined;
    let cancelled = false;
    loadBuffer(source)
      .then((decoded) => {
        if (!cancelled) setBuffer(decoded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [source]);

  const stopNode = useCallback(() => {
    const node = nodeRef.current;
    nodeRef.current = null;
    if (node) {
      try {
        node.stop();
      } catch {
        // déjà arrêté
      }
    }
    setIsPlaying(false);
  }, []);

  const startNode = useCallback(
    (startMs) => {
      const ctx = getAudioContext();
      // Déjà programmée pour cette heure : rien à refaire (pas de coupure)
      if (nodeRef.current && nodeStartRef.current === startMs) return;
      stopNode();
      if (!ctx || !buffer || ctx.state !== 'running') return;
      const delay = (startMs - Date.now()) / 1000;
      if (-delay >= buffer.duration) return; // déjà fini
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      node.onended = () => {
        if (nodeRef.current === node) {
          nodeRef.current = null;
          setIsPlaying(false);
        }
      };
      if (delay >= 0) node.start(ctx.currentTime + delay);
      else node.start(0, -delay);
      nodeRef.current = node;
      nodeStartRef.current = startMs;
      setIsPlaying(true);
    },
    [buffer, stopNode]
  );

  const playAt = useCallback(
    (startMs) => {
      startRef.current = startMs;
      startNode(startMs);
    },
    [startNode]
  );

  const stop = useCallback(() => {
    startRef.current = null;
    stopNode();
  }, [stopNode]);

  // Son débloqué en cours de lecture (ou extrait chargé en retard) : on
  // rejoint la lecture demandée à la bonne position
  useEffect(() => {
    if (running && buffer && startRef.current != null && !nodeRef.current) {
      startNode(startRef.current);
    }
  }, [running, buffer, startNode]);

  useEffect(() => () => stopNode(), [stopNode]);

  const unlock = useCallback(() => handleUnlockGesture(), []);

  return {
    isLoaded: !!buffer,
    duration: buffer?.duration ?? 0,
    isPlaying,
    canPlay: running,
    playAt,
    stop,
    unlock,
  };
}

function useNativeSyncedAudio(source) {
  const player = useSamplePlayer(source);
  const timerRef = useRef(null);
  const { playFrom, stop: stopPlayer } = player;

  const stop = useCallback(() => {
    clearTimeout(timerRef.current);
    stopPlayer();
  }, [stopPlayer]);

  const playAt = useCallback(
    (startMs) => {
      clearTimeout(timerRef.current);
      const delay = startMs - Date.now();
      if (delay > 0) timerRef.current = setTimeout(() => playFrom(0), delay);
      else playFrom(-delay / 1000);
    },
    [playFrom]
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return {
    isLoaded: !!player.status.isLoaded,
    duration: player.duration,
    isPlaying: player.isPlaying,
    canPlay: true,
    playAt,
    stop,
    unlock: () => {},
  };
}
