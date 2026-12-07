// src/lib/playHistory.js
//
// Questions déjà jouées sur cet appareil, d'une partie à l'autre, pour
// éviter de les reproposer (voir drawQuestions). En multijoueur, c'est
// l'historique de l'appareil de l'hôte, qui tire les questions.
//
// Structure : { [questionId]: { lastPlayedAt, missed, timesPlayed } }
//  - missed : personne n'a marqué de point à la dernière partie
//
// usePlayHistory() donne l'historique aux écrans et les met à jour dès
// qu'une question est enregistrée (jauges de découverte des stages).

import { useSyncExternalStore } from 'react';
import { getStagePool } from '../data/stages';
import { computeScoreForPlayer } from './checkAnswer';
import { readJSON, writeJSON } from './localStore';

const KEY = 'samplee.playHistory';

// Copie en mémoire : un objet stable tant que rien n'est enregistré
let cache = null;
const listeners = new Set();

export function loadPlayHistory() {
  if (!cache) {
    const history = readJSON(KEY, {});
    cache = history && typeof history === 'object' ? history : {};
  }
  return cache;
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Historique de l'appareil, qui se met à jour quand on joue. */
export function usePlayHistory() {
  return useSyncExternalStore(subscribe, loadPlayHistory, loadPlayHistory);
}

/**
 * Découverte d'un stage : { total, discovered } = morceaux du stage et
 * combien ont déjà été joués sur cet appareil.
 */
export function getStageDiscovery(stageId, history = loadPlayHistory()) {
  const pool = getStagePool(stageId);
  return {
    total: pool.length,
    discovered: pool.filter((q) => history[q.id]).length,
  };
}

/**
 * Ce que tirera la prochaine manche du stage (voir drawQuestions) :
 *  - fresh : morceaux jamais joués
 *  - replayed : morceaux déjà joués, pour compléter
 *  - leftAfter : morceaux encore inédits après cette manche
 */
export function getReplayPreview(stageId, stageLength, history = loadPlayHistory()) {
  const { total, discovered } = getStageDiscovery(stageId, history);
  const unseen = total - discovered;
  const count = Math.min(stageLength, total);
  const fresh = Math.min(count, unseen);
  return { fresh, replayed: count - fresh, leftAfter: unseen - fresh };
}

/**
 * Enregistre une question qui vient d'être jouée.
 * answersByPlayer : { [playerId]: { artist, song } } (absent = pas de réponse)
 */
export function recordQuestionPlayed(question, answersByPlayer, playerIds) {
  if (!question?.id) return;
  const missed = playerIds.every(
    (id) => computeScoreForPlayer(answersByPlayer?.[id], question) === 0
  );
  const history = loadPlayHistory();
  cache = {
    ...history,
    [question.id]: {
      lastPlayedAt: Date.now(),
      missed,
      timesPlayed: (history[question.id]?.timesPlayed ?? 0) + 1,
    },
  };
  writeJSON(KEY, cache);
  listeners.forEach((listener) => listener());
}
