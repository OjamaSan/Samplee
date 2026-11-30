// src/lib/rounds.js
//
// Une manche = un stage joué une fois : ses questions sont tirées au
// lancement et ne changent plus. Rejouer le même stage crée une nouvelle
// manche (les points de la précédente restent acquis).

import {
  getDifficultyProfile,
  normalizeDifficulty,
  normalizeSettings,
} from '../config/gameConfig';
import { getQuestionById } from '../data/questions';
import { getStagePool } from '../data/stages';
import { drawQuestions } from './drawQuestions';
import { loadPlayHistory } from './playHistory';

function newRoundId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Tire les questions d'une nouvelle manche.
 *  - settings : réglages de la partie (longueur du stage)
 *  - difficulty : difficulté choisie pour ce stage (voir DIFFICULTY_PROFILES)
 * Retourne { id, stageId, difficulty, questionIds }, ou null si le stage
 * est vide.
 */
export function createRound(stageId, settings, difficulty) {
  const { stageLength } = normalizeSettings(settings);
  const level = normalizeDifficulty(difficulty);
  const questions = drawQuestions({
    pool: getStagePool(stageId),
    length: stageLength,
    drawWeights: getDifficultyProfile(level).drawWeights,
    history: loadPlayHistory(),
  });
  if (!questions.length) return null;
  return {
    id: newRoundId(),
    stageId,
    difficulty: level,
    questionIds: questions.map((q) => q.id),
  };
}

/** Questions d'une manche, dans l'ordre de jeu. */
export function getRoundQuestions(round) {
  return (round?.questionIds ?? []).map(getQuestionById).filter(Boolean);
}
