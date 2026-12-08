// src/lib/audioSequence.js
//
// Enchaînement de plusieurs fichiers audio à des instants fixés à l'avance
// (vidéo « What is sampling? »), lancé par un seul appui.
//
//  - Web : Web Audio API, comme la lecture synchronisée (voir
//    syncedAudio.js). Les navigateurs mobiles exigent un geste par nouvel
//    élément <audio> : les fichiers sont donc décodés à l'avance, puis tous
//    programmés sur l'horloge audio au moment de l'appui. Le son reste calé
//    sur l'animation, sans dérive.
//  - Natif : un lecteur expo-audio par fichier, lancé par minuterie.
//    keepAudioSessionActive : sur iOS, expo-audio coupe la session audio
//    ~100 ms après la fin ou la pause d'un lecteur. Une réplique qui
//    démarre dans ce laps de temps (GAP entre répliques) serait muette.
//    La session reste donc active tant que les lecteurs existent.

import { createAudioPlayer } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import { getAudioContext, loadBuffer, unlockAudio } from './syncedAudio';

const IS_WEB = Platform.OS === 'web';

/** Marge entre l'appui et le premier son (le temps de tout programmer). */
const START_DELAY_MS = 150;

/**
 * - sources : fichiers audio (require), dans un ordre fixe (un même fichier
 *   peut y figurer plusieurs fois)
 * Retourne { ready, start, stop } :
 *  - ready : tous les fichiers sont prêts à jouer
 *  - start(schedule) : schedule[i] dit quand jouer sources[i], à appeler
 *    pendant un appui. Retourne l'heure de départ (Date.now) du temps 0.
 *  - stop() : coupe tout
 * Chaque entrée de schedule : { at, offset?, duration?, fadeIn?, fadeOut?,
 * volume? } : départ dans la séquence, position de départ dans le
 * fichier, durée jouée (par défaut jusqu'au bout), fondus d'entrée et de
 * sortie (secondes), volume (0..1, 1 par défaut).
 */
export function useAudioSequence(sources) {
  const web = useWebSequence(IS_WEB ? sources : null);
  const native = useNativeSequence(IS_WEB ? null : sources);
  return IS_WEB ? web : native;
}

function useWebSequence(sources) {
  const [buffers, setBuffers] = useState(null);
  const nodesRef = useRef([]);

  useEffect(() => {
    if (!sources || !getAudioContext()) return undefined;
    let cancelled = false;
    Promise.all(sources.map((source) => loadBuffer(source)))
      .then((decoded) => {
        if (!cancelled) setBuffers(decoded);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [sources]);

  const stop = useCallback(() => {
    nodesRef.current.forEach((node) => {
      try {
        node.stop();
      } catch {
        // déjà arrêté
      }
    });
    nodesRef.current = [];
  }, []);

  const start = useCallback(
    (schedule) => {
      stop();
      unlockAudio();
      const ctx = getAudioContext();
      const startMs = Date.now() + START_DELAY_MS;
      if (!ctx || !buffers) return startMs;
      const base = ctx.currentTime + START_DELAY_MS / 1000;
      nodesRef.current = buffers.map((buffer, i) => {
        const { at = 0, offset = 0, duration, fadeIn = 0, fadeOut = 0, volume = 1 } =
          schedule[i] ?? {};
        const length = Math.max(0, Math.min(duration ?? Infinity, buffer.duration - offset));
        const when = base + at;
        const node = ctx.createBufferSource();
        const gain = ctx.createGain();
        node.buffer = buffer;
        node.connect(gain);
        gain.connect(ctx.destination);
        gain.gain.setValueAtTime(volume, when);
        if (fadeIn > 0) {
          gain.gain.setValueAtTime(0, when);
          gain.gain.linearRampToValueAtTime(volume, when + fadeIn);
        }
        if (fadeOut > 0) {
          gain.gain.setValueAtTime(volume, when + length - fadeOut);
          gain.gain.linearRampToValueAtTime(0, when + length);
        }
        node.start(when, offset, length);
        return node;
      });
      return startMs;
    },
    [buffers, stop]
  );

  useEffect(() => () => stop(), [stop]);

  return { ready: !!buffers, start, stop };
}

function useNativeSequence(sources) {
  const [players, setPlayers] = useState([]);
  const timersRef = useRef([]);

  useEffect(() => {
    if (!sources) return undefined;
    const created = sources.map((source) =>
      createAudioPlayer(source, { keepAudioSessionActive: true })
    );
    setPlayers(created);
    return () => {
      created.forEach((player) => {
        try {
          player.remove();
        } catch {
          // déjà libéré
        }
      });
    };
  }, [sources]);

  const stop = useCallback(() => {
    timersRef.current.forEach((id) => {
      clearTimeout(id);
      clearInterval(id);
    });
    timersRef.current = [];
    players.forEach((player) => {
      try {
        player.pause();
      } catch {
        // déjà libéré
      }
    });
  }, [players]);

  const start = useCallback(
    (schedule) => {
      stop();
      const startMs = Date.now() + START_DELAY_MS;
      const timers = [];
      timersRef.current = timers;
      players.forEach((player, i) => {
        const { at = 0, offset = 0, duration, fadeIn = 0, fadeOut = 0, volume = 1 } =
          schedule[i] ?? {};
        const safely = (fn) => {
          try {
            fn();
          } catch {
            // lecteur libéré entre-temps
          }
        };
        timers.push(
          setTimeout(() => {
            const playStart = Date.now();
            safely(() => {
              player.volume = fadeIn > 0 ? 0 : volume;
              player.seekTo(offset);
              player.play();
            });
            // Fondus : volume ajusté par petits pas
            if (fadeIn > 0 || (fadeOut > 0 && duration != null)) {
              timers.push(
                setInterval(() => {
                  const t = (Date.now() - playStart) / 1000;
                  let level = 1;
                  if (fadeIn > 0) level = Math.min(level, t / fadeIn);
                  if (fadeOut > 0 && duration != null) {
                    level = Math.min(level, (duration - t) / fadeOut);
                  }
                  safely(() => {
                    player.volume = volume * Math.max(0, Math.min(1, level));
                  });
                }, 50)
              );
            }
            if (duration != null) {
              timers.push(setTimeout(() => safely(() => player.pause()), duration * 1000));
            }
          }, START_DELAY_MS + at * 1000)
        );
      });
      return startMs;
    },
    [players, stop]
  );

  useEffect(() => () => stop(), [stop]);

  return { ready: players.length > 0, start, stop };
}
