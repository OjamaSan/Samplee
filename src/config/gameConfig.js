// src/config/gameConfig.js
//
// Réglages de déroulement de partie (local et en ligne).

/**
 * Moment de la correction :
 *  - 'perQuestion' : chaque question est corrigée juste après avoir été jouée
 *                    (question 1 → correction 1 → question 2 → …)
 *  - 'endOfStage'  : toutes les questions d'abord, puis toutes les corrections
 *                    (ancien fonctionnement)
 */
export const CORRECTION_MODE = 'perQuestion';

export const isPerQuestionCorrection = () => CORRECTION_MODE === 'perQuestion';

/** Points max par question : 1 pour l'artiste + 1 pour le titre. */
export const MAX_POINTS_PER_QUESTION = 2;

// ---------- Types de partie ----------

/**
 * - single    : un joueur, un appareil
 * - sameRoom  : tout le monde dans la même pièce, chacun répond sur son
 *               téléphone, seul l'hôte joue les extraits (mode en ligne)
 * - remote    : chacun chez soi, chacun écoute sur son appareil (à venir)
 * - oneDevice : plusieurs joueurs / équipes qui répondent à tour de rôle
 *               sur le même appareil
 */
export const GAME_TYPES = [
  {
    id: 'single',
    group: 'solo',
    title: 'Single player',
    description: 'Play on your own.',
    enabled: true,
  },
  {
    id: 'sameRoom',
    group: 'multi',
    title: 'Same room',
    description:
      'Everyone answers on their phone. The host plays the samples for the whole room.',
    enabled: true,
  },
  {
    id: 'oneDevice',
    group: 'multi',
    title: 'One device',
    description: 'Players or teams take turns answering on this device.',
    enabled: true,
  },
  {
    id: 'remote',
    group: 'multi',
    title: 'Remote',
    description: 'Everyone plays from home and listens on their own device.',
    enabled: false,
  },
];

// ---------- Réglages de la partie ----------

export const TIME_LIMIT_MIN = 5;
export const TIME_LIMIT_MAX = 300;
export const TIME_LIMIT_DEFAULT = 30;

/** Nombre de questions par stage (plafonné aux morceaux du stage). */
export const STAGE_LENGTHS = [5, 10, 15];
export const STAGE_LENGTH_DEFAULT = 5;

/**
 * Difficulté d'un stage, choisie par l'hôte au moment de le lancer (deux
 * stages d'une même partie peuvent avoir des difficultés différentes).
 * Chaque profil regroupe les leviers de difficulté ; pour l'instant seul
 * le tirage des questions en tient compte.
 *  - drawWeights : poids relatif au tirage d'une question selon sa
 *    difficulté (1 à 3). Ce n'est pas un filtre : toutes les questions
 *    restent tirables, pour que les stages restent remplis.
 * Futurs leviers (à ajouter ici, lus par le module concerné) : longueur
 * ou position de l'extrait, tolérance des réponses, indices…
 */
export const DIFFICULTY_PROFILES = {
  easy: {
    title: 'Easy',
    description: 'Mostly huge hits.',
    drawWeights: { 1: 6, 2: 3, 3: 1 },
  },
  medium: {
    title: 'Medium',
    description: 'A balanced mix.',
    drawWeights: { 1: 3, 2: 4, 3: 3 },
  },
  hard: {
    title: 'Hard',
    description: 'More tracks for connoisseurs.',
    drawWeights: { 1: 1, 2: 3, 3: 6 },
  },
};
export const DIFFICULTIES = Object.keys(DIFFICULTY_PROFILES);
export const DIFFICULTY_DEFAULT = 'medium';

export function normalizeDifficulty(raw) {
  return DIFFICULTIES.includes(raw) ? raw : DIFFICULTY_DEFAULT;
}

export function getDifficultyProfile(difficulty) {
  return DIFFICULTY_PROFILES[difficulty] ?? DIFFICULTY_PROFILES.medium;
}

/**
 * Rôle de l'hôte (parties en ligne) :
 *  - 'player'     : il répond comme les autres
 *  - 'gameMaster' : il anime (joue les extraits, fait avancer la partie)
 *                   sans répondre ni apparaître au classement
 */
export const HOST_ROLES = ['player', 'gameMaster'];

/**
 * - timeLimit : secondes pour répondre à une question, ou null (pas de
 *   limite). Le compte à rebours démarre quand l'extrait a été lu
 *   jusqu'au bout une première fois (pas s'il est interrompu).
 * - stageLength : questions par stage (voir STAGE_LENGTHS)
 * - hostRole : voir HOST_ROLES
 */
export const DEFAULT_SETTINGS = {
  timeLimit: null,
  stageLength: STAGE_LENGTH_DEFAULT,
  hostRole: 'player',
};

/** Réglages complets et valides, quelle que soit leur provenance. */
export function normalizeSettings(raw) {
  const timeLimit = Number(raw?.timeLimit);
  return {
    timeLimit:
      Number.isFinite(timeLimit) && timeLimit > 0
        ? clampTimeLimit(timeLimit)
        : null,
    stageLength: STAGE_LENGTHS.includes(Number(raw?.stageLength))
      ? Number(raw.stageLength)
      : STAGE_LENGTH_DEFAULT,
    hostRole: HOST_ROLES.includes(raw?.hostRole) ? raw.hostRole : 'player',
  };
}

export function clampTimeLimit(seconds) {
  const n = Math.round(Number(seconds));
  if (!Number.isFinite(n)) return TIME_LIMIT_DEFAULT;
  return Math.min(TIME_LIMIT_MAX, Math.max(TIME_LIMIT_MIN, n));
}
