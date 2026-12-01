// src/lib/streaks.js
//
// Séries de bonnes réponses (🔥) : nombre de questions d'affilée où un
// joueur a marqué au moins un point, sur toute la partie (les manches
// s'enchaînent). Seules les questions déjà corrigées comptent : pendant
// une question, on ne doit rien deviner des réponses en cours.

import { computeScoreForPlayer } from './checkAnswer';
import { getRoundQuestions } from './rounds';
import { getAllRounds, getQuestionResults } from '../data/roundResultsStore';

/** À partir de combien de bonnes réponses d'affilée la flamme s'affiche. */
export const STREAK_MIN = 2;

/**
 * - entries : [{ question, answers: { [playerId]: answer } }] dans l'ordre de jeu
 * Retourne { [playerId]: longueur de la série en cours }.
 */
export function computeStreaks(entries, playerIds) {
  const streaks = {};
  playerIds.forEach((id) => {
    streaks[id] = 0;
  });
  entries.forEach(({ question, answers }) => {
    playerIds.forEach((id) => {
      const scored = computeScoreForPlayer(answers?.[id], question) > 0;
      streaks[id] = scored ? streaks[id] + 1 : 0;
    });
  });
  return streaks;
}

/** Série après une question qui vient d'être corrigée. */
export function nextStreak(before, score) {
  return score > 0 ? (before ?? 0) + 1 : 0;
}

/**
 * Partie locale : séries avant la question `questionIndex` de la manche
 * `roundId` (manches précédentes entières + questions déjà corrigées de
 * celle-ci, soit les `correctedCount` premières).
 */
export function getLocalStreaks(roundId, correctedCount, playerIds) {
  const entries = [];
  for (const round of getAllRounds()) {
    const questions = getRoundQuestions(round);
    const isCurrent = round.id === roundId;
    const played = isCurrent ? questions.slice(0, correctedCount) : questions;
    played.forEach((question) => {
      const answers = getQuestionResults(round.id, question.id);
      if (answers) entries.push({ question, answers });
    });
    if (isCurrent) break;
  }
  return computeStreaks(entries, playerIds);
}

/**
 * Partie en ligne : même calcul à partir de la salle. Les identifiants de
 * manche commencent par l'horodatage (base 36, longueur fixe) : l'ordre
 * alphabétique est l'ordre de jeu.
 */
export function getRoomStreaks(room, correctedCount, playerIds) {
  const entries = [];
  const roundIds = Object.keys(room?.rounds ?? {}).sort();
  for (const rid of roundIds) {
    const questions = getRoundQuestions(room.rounds[rid]);
    const isCurrent = rid === room.roundId;
    const played = isCurrent ? questions.slice(0, correctedCount) : questions;
    played.forEach((question) => {
      entries.push({ question, answers: room?.answers?.[rid]?.[question.id] ?? {} });
    });
    if (isCurrent) break;
  }
  return computeStreaks(entries, playerIds);
}
