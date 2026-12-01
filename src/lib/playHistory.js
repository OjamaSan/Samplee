// src/lib/playHistory.js
//
// Questions déjà jouées sur cet appareil, d'une partie à l'autre, pour
// éviter de les reproposer (voir drawQuestions). En multijoueur, c'est
// l'historique de l'appareil de l'hôte, qui tire les questions.
//
// Structure : { [questionId]: { lastPlayedAt, missed, timesPlayed } }
//  - missed : personne n'a marqué de point à la dernière partie

import { computeScoreForPlayer } from './checkAnswer';
import { readJSON, writeJSON } from './localStore';

const KEY = 'samplee.playHistory';

export function loadPlayHistory() {
  const history = readJSON(KEY, {});
  return history && typeof history === 'object' ? history : {};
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
  history[question.id] = {
    lastPlayedAt: Date.now(),
    missed,
    timesPlayed: (history[question.id]?.timesPlayed ?? 0) + 1,
  };
  writeJSON(KEY, history);
}
