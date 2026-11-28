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

/**
 * Rôle de l'hôte (parties en ligne) :
 *  - 'player'     : il répond comme les autres
 *  - 'gameMaster' : il anime (joue les extraits, fait avancer la partie)
 *                   sans répondre ni apparaître au classement
 */
export const HOST_ROLES = ['player', 'gameMaster'];

/**
 * timeLimit : secondes pour répondre à une question, ou null (pas de limite).
 * Le compte à rebours démarre à la première lecture de l'extrait.
 */
export const DEFAULT_SETTINGS = {
  timeLimit: null,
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
    hostRole: HOST_ROLES.includes(raw?.hostRole) ? raw.hostRole : 'player',
  };
}

export function clampTimeLimit(seconds) {
  const n = Math.round(Number(seconds));
  if (!Number.isFinite(n)) return TIME_LIMIT_DEFAULT;
  return Math.min(TIME_LIMIT_MAX, Math.max(TIME_LIMIT_MIN, n));
}
