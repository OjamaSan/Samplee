// src/lib/samplePlayback.js
//
// Outils communs à la lecture des extraits (questions et corrections,
// en local comme en ligne).

import { useAudioPlayer, useAudioPlayerStatus } from 'expo-audio';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, Easing } from 'react-native';

/**
 * Lecteur d'un extrait : lecture toujours depuis le début, arrêt,
 * et arrêt automatique quand l'écran disparaît.
 * source null → aucun son chargé (ex. joueur en ligne qui n'est pas l'hôte).
 */
export function useSamplePlayer(source) {
  // keepAudioSessionActive : sur iOS, expo-audio coupe la session audio
  // ~100 ms après une pause ; un son relancé juste après (écran suivant,
  // « réécouter »…) resterait muet. Session libérée quand le lecteur
  // disparaît (écran quitté).
  const audio = useAudioPlayer(source ?? null, { keepAudioSessionActive: true });
  const status = useAudioPlayerStatus(audio);

  const play = useCallback(() => {
    if (!status.isLoaded) return false;
    audio.seekTo(0);
    audio.play();
    return true;
  }, [audio, status.isLoaded]);

  // Lecture à partir d'une position (secondes) : rattrapage d'une lecture
  // synchronisée déjà commencée (son sur chaque appareil)
  const playFrom = useCallback(
    (seconds) => {
      if (!status.isLoaded) return false;
      audio.seekTo(Math.max(0, seconds));
      audio.play();
      return true;
    },
    [audio, status.isLoaded]
  );

  // Position exacte (secondes), lue directement sur le lecteur : le statut,
  // lui, n'est rafraîchi que par intervalles
  const getCurrentTime = useCallback(() => {
    try {
      return audio.currentTime;
    } catch {
      return 0;
    }
  }, [audio]);

  const seekTo = useCallback(
    (seconds) => {
      try {
        audio.seekTo(Math.max(0, seconds));
      } catch {
        // lecteur déjà libéré
      }
    },
    [audio]
  );

  const stop = useCallback(() => {
    try {
      audio.pause();
    } catch {
      // lecteur déjà libéré
    }
  }, [audio]);

  // Sécurité : rien ne continue de jouer après avoir quitté l'écran
  useEffect(() => () => stop(), [stop]);

  const duration = Number.isFinite(status.duration) ? status.duration : 0;

  return {
    status,
    isPlaying: !!status.playing,
    duration,
    play,
    playFrom,
    seekTo,
    getCurrentTime,
    stop,
  };
}

/**
 * Vrai dès que l'extrait a été lu une fois jusqu'au bout. Une lecture
 * interrompue (bouton stop) ne compte pas. Sert à lancer le compte à
 * rebours des questions.
 *  - player : retour de useSamplePlayer
 */
export function useSamplePlayedToEnd(player) {
  const [done, setDone] = useState(false);
  const wasPlayingRef = useRef(false);
  const { didJustFinish, currentTime } = player.status;
  const { isPlaying, duration } = player;

  useEffect(() => {
    if (done) return;
    if (didJustFinish) {
      setDone(true);
      return;
    }
    // Filet de sécurité si la fin n'est pas signalée : une lecture qui
    // s'arrête à moins d'une demi-seconde de la fin compte aussi.
    if (
      wasPlayingRef.current &&
      !isPlaying &&
      duration > 0 &&
      currentTime >= duration - 0.5
    ) {
      setDone(true);
    }
    wasPlayingRef.current = isPlaying;
  }, [done, didJustFinish, isPlaying, currentTime, duration]);

  return done;
}

/**
 * Lance la lecture une seule fois, dès que le son est chargé
 * (ex. audio de correction : l'hôte n'a pas à appuyer sur "Reveal answer").
 *  - enabled : false → rien (joueur qui n'est pas l'hôte, déjà révélé…).
 *    Seule sa valeur au moment du chargement compte.
 * Si le navigateur refuse la lecture automatique, le bouton reste là.
 */
export function useAutoPlayOnce(player, enabled = true) {
  const doneRef = useRef(false);
  const { play } = player;
  const isLoaded = !!player.status.isLoaded;

  useEffect(() => {
    if (!enabled || doneRef.current || !isLoaded) return;
    doneRef.current = true;
    try {
      play();
    } catch {
      // lecture refusée : l'utilisateur lancera l'audio lui-même
    }
  }, [enabled, isLoaded, play]);
}

/**
 * Valeur animée de 0 à 1 qui avance au rythme de la lecture.
 *  - playing : la lecture est en cours
 *  - duration : durée totale (secondes)
 *  - elapsed : secondes déjà jouées au moment où la lecture est détectée
 *  - syncKey : change quand une nouvelle lecture commence (resynchronise)
 * Hors lecture, la valeur revient à 0.
 */
export function usePlaybackProgress({ playing, duration, elapsed = 0, syncKey = null }) {
  const value = useRef(new Animated.Value(0)).current;
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;

  useEffect(() => {
    value.stopAnimation();
    if (!playing || !(duration > 0)) {
      value.setValue(0);
      return undefined;
    }

    const start = Math.min(Math.max(elapsedRef.current, 0), duration);
    value.setValue(start / duration);

    const animation = Animated.timing(value, {
      toValue: 1,
      duration: (duration - start) * 1000,
      easing: Easing.linear,
      useNativeDriver: false,
    });
    animation.start();
    return () => animation.stop();
  }, [playing, duration, syncKey, value]);

  return value;
}
