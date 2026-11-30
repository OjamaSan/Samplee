// src/data/roundResultsStore.js
//
// Manches et réponses de la partie locale en cours (en mémoire).
// rounds[roundId] = { id, stageId, difficulty, questionIds,
//                     results: { [questionId]: answersByPlayer } }

let rounds = {};

/** Démarre une manche (voir lib/rounds.js createRound). */
export function startRound(round) {
  rounds[round.id] = { ...round, results: {} };
}

export function getRound(roundId) {
  return rounds[roundId] ?? null;
}

/** Difficulté de la dernière manche lancée (pour pré-sélectionner la suivante). */
export function getLastDifficulty() {
  return Object.values(rounds).at(-1)?.difficulty ?? null;
}

/** Toutes les manches jouées pendant la partie. */
export function getAllRounds() {
  return Object.values(rounds);
}

/** Appelé à chaque fin de question (depuis la route round). */
export function saveQuestionResults(roundId, questionId, answersByPlayer) {
  const round = rounds[roundId];
  if (!round) return;
  round.results[questionId] = answersByPlayer;
}

/** Réponses des joueurs à une question d'une manche, ou null. */
export function getQuestionResults(roundId, questionId) {
  return rounds[roundId]?.results?.[questionId] ?? null;
}

/** Nouvelle partie : on oublie toutes les manches. */
export function resetAllResults() {
  rounds = {};
}
