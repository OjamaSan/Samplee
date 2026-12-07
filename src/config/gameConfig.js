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

// ---------- Questions ----------

/**
 * Retire du jeu les questions dont l'audio de correction n'est pas encore
 * fait (correctionAudioSource vide) : elles n'apparaissent dans aucun
 * stage. Une question réapparaît d'elle-même dès que sa correction est
 * ajoutée. Mettre à false pour les remettre toutes en jeu.
 */
export const HIDE_QUESTIONS_WITHOUT_CORRECTION = true;

// ---------- Types de partie ----------

/**
 * - single    : un joueur, un appareil
 * - sameRoom  : tout le monde dans la même pièce, chacun répond sur son
 *               téléphone, seul l'hôte joue les extraits (mode en ligne)
 * - remote    : chacun chez soi, chacun écoute sur son appareil (mode en
 *               ligne lui aussi : même déroulé que sameRoom, seul le
 *               réglage `audio` change, voir getDefaultSettingsFor)
 * - oneDevice : plusieurs joueurs / équipes qui répondent à tour de rôle
 *               sur le même appareil
 * Titre et description : gameType.types.<id> dans src/i18n.
 */
export const GAME_TYPES = [
  {
    id: 'single',
    group: 'solo',
    enabled: true,
  },
  {
    id: 'sameRoom',
    group: 'multi',
    enabled: true,
  },
  {
    id: 'oneDevice',
    group: 'multi',
    enabled: true,
  },
  {
    id: 'remote',
    group: 'multi',
    enabled: true,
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
 * Réglage du nombre de questions par stage. Masqué pour l'instant (pas
 * encore assez de morceaux) : tous les stages font STAGE_LENGTH_DEFAULT
 * questions. Remettre à true pour le réafficher.
 */
export const SHOW_STAGE_LENGTH_SETTING = false;

/**
 * Difficulté d'un stage, choisie par l'hôte au moment de le lancer (deux
 * stages d'une même partie peuvent avoir des difficultés différentes).
 * Chaque profil regroupe les leviers de difficulté ; pour l'instant seul
 * le tirage des questions en tient compte.
 *  - drawWeights : poids relatif au tirage d'une question selon sa
 *    difficulté (1 à 3). Ce n'est pas un filtre : toutes les questions
 *    restent tirables, pour que les stages restent remplis.
 * Nom affiché : difficulty.<id> dans src/i18n.
 * Futurs leviers (à ajouter ici, lus par le module concerné) : longueur
 * ou position de l'extrait, tolérance des réponses, indices…
 */
export const DIFFICULTY_PROFILES = {
  easy: {
    // Surtout de gros tubes
    drawWeights: { 1: 6, 2: 3, 3: 1 },
  },
  medium: {
    // Un mélange équilibré
    drawWeights: { 1: 3, 2: 4, 3: 3 },
  },
  hard: {
    // Plus de morceaux pour connaisseurs
    drawWeights: { 1: 1, 2: 3, 3: 6 },
  },
};
export const DIFFICULTIES = Object.keys(DIFFICULTY_PROFILES);
export const DIFFICULTY_DEFAULT = 'medium';

export function normalizeDifficulty(raw) {
  return DIFFICULTIES.includes(raw) ? raw : DIFFICULTY_DEFAULT;
}

/**
 * Sélecteur de difficulté sur l'écran de choix du stage. Masqué pour
 * l'instant (pas encore assez de morceaux difficiles) : tous les stages se
 * tirent alors en DIFFICULTY_WHEN_PICKER_HIDDEN. Remettre à true pour le
 * réafficher.
 */
export const SHOW_DIFFICULTY_PICKER = false;
export const DIFFICULTY_WHEN_PICKER_HIDDEN = 'easy';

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
 * Où sort le son des extraits (parties en ligne) :
 *  - 'host'     : chez l'hôte seulement (Same room, tout le monde dans la
 *                 même pièce)
 *  - 'everyone' : sur chaque appareil, lancé au même instant partout
 *                 (Remote, chacun chez soi ; voir online/useOnlinePlayback)
 */
export const AUDIO_MODES = ['host', 'everyone'];

/**
 * - timeLimit : secondes pour répondre à une question, ou null (pas de
 *   limite). Le compte à rebours démarre quand l'extrait a été lu
 *   jusqu'au bout une première fois (pas s'il est interrompu).
 * - stageLength : questions par stage (voir STAGE_LENGTHS)
 * - hostRole : voir HOST_ROLES
 * - audio : voir AUDIO_MODES
 */
export const DEFAULT_SETTINGS = {
  timeLimit: null,
  stageLength: STAGE_LENGTH_DEFAULT,
  hostRole: 'player',
  audio: 'host',
};

/**
 * Réglages de départ d'une partie en ligne selon son type. Remote : son
 * sur chaque appareil, et limite de temps activée par défaut (personne
 * n'est là pour presser les retardataires).
 */
export function getDefaultSettingsFor(gameTypeId) {
  if (gameTypeId === 'remote') {
    return { ...DEFAULT_SETTINGS, audio: 'everyone', timeLimit: TIME_LIMIT_DEFAULT };
  }
  return DEFAULT_SETTINGS;
}

/** Réglages complets et valides, quelle que soit leur provenance. */
export function normalizeSettings(raw) {
  const timeLimit = Number(raw?.timeLimit);
  const audio = AUDIO_MODES.includes(raw?.audio) ? raw.audio : 'host';
  return {
    timeLimit:
      Number.isFinite(timeLimit) && timeLimit > 0
        ? clampTimeLimit(timeLimit)
        : null,
    // Réglage masqué : longueur imposée, même pour d'anciens réglages
    stageLength:
      SHOW_STAGE_LENGTH_SETTING && STAGE_LENGTHS.includes(Number(raw?.stageLength))
        ? Number(raw.stageLength)
        : STAGE_LENGTH_DEFAULT,
    // Son sur chaque appareil (Remote) : pas de maître du jeu, l'hôte joue
    hostRole:
      audio !== 'everyone' && HOST_ROLES.includes(raw?.hostRole) ? raw.hostRole : 'player',
    audio,
  };
}

export function clampTimeLimit(seconds) {
  const n = Math.round(Number(seconds));
  if (!Number.isFinite(n)) return TIME_LIMIT_DEFAULT;
  return Math.min(TIME_LIMIT_MAX, Math.max(TIME_LIMIT_MIN, n));
}
