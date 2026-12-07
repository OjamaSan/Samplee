// src/data/stages.js
//
// Un stage est un filtre sur le pool de questions (par genre ou par
// décennie) : ses questions sont tirées au hasard à chaque partie
// (voir lib/drawQuestions.js). Deux familles, présentées dans deux
// onglets séparés de l'écran de sélection. Le stage « Mix » (type 'all',
// sans filtre) pioche dans tout le pool et apparaît en tête des deux
// onglets.

import { t } from '../i18n';
import { AVATARS } from './avatars';
import { QUESTION_POOL } from './questions';

/** Sous ce nombre de morceaux, un stage est affiché mais pas jouable. */
export const MIN_STAGE_TRACKS = 3;

// Nom de l'onglet : stageSelect.tabs.<id> dans src/i18n
export const STAGE_TYPES = [{ id: 'genre' }, { id: 'decade' }];

// Nom affiché : stages.<id> dans src/i18n (voir getStageTitle)
// avatarIds : voir src/data/avatars.js
// illustration : objet dessiné au fond de la carte (voir StageIllustration) :
// appareil d'écoute de la décennie, ou instrument typique du genre
export const STAGES = [
  // ---------- Tout le pool (dans les deux onglets) ----------
  {
    id: 'mix',
    type: 'all',
    filter: {},
    // Couleur des écrans de jeu ; la carte, elle, reprend en bandes
    // les couleurs de tous les autres stages (voir StageCard)
    colorFamily: 'rouge',
    avatarIds: AVATARS.map((a) => a.id),
  },

  // ---------- Par genre ----------
  {
    id: 'genre-rnb',
    type: 'genre',
    filter: { genre: 'rnb' },
    colorFamily: 'turquoise',
    illustration: 'piano',
    avatarIds: ['rnb_01', 'rnb_02'],
  },
  {
    id: 'genre-house',
    type: 'genre',
    filter: { genre: 'house' },
    colorFamily: 'cobalt',
    illustration: 'drumMachine',
    avatarIds: ['hs_01', 'hs_02'],
  },
  {
    id: 'genre-pop',
    type: 'genre',
    filter: { genre: 'pop' },
    colorFamily: 'green',
    illustration: 'microphone',
    avatarIds: ['pop_01', 'pop_02'],
  },
  {
    id: 'genre-edm',
    type: 'genre',
    filter: { genre: 'edm' },
    colorFamily: 'blue',
    illustration: 'synth',
    avatarIds: ['edm_01', 'edm_02'],
  },
  {
    id: 'genre-rap',
    type: 'genre',
    filter: { genre: 'rap' },
    colorFamily: 'purple',
    illustration: 'sampler',
    avatarIds: ['rap_01', 'rap_02'],
  },
  {
    id: 'genre-reggaeton',
    type: 'genre',
    filter: { genre: 'reggaeton' },
    colorFamily: 'yellow',
    illustration: 'bongos',
    avatarIds: ['reggaeton_01', 'reggaeton_02'],
  },

  // ---------- Par décennie ----------
  // Trois artistes emblématiques de chaque décennie
  {
    id: 'decade-1990s',
    type: 'decade',
    filter: { decade: '1990s' },
    colorFamily: 'purple',
    illustration: 'boombox',
    avatarIds: ['rap_01', 'rap_02', 'rnb_02'], // Tupac, Biggie, Mary J. Blige
  },
  {
    id: 'decade-2000s',
    type: 'decade',
    filter: { decade: '2000s' },
    colorFamily: 'turquoise',
    illustration: 'ipod',
    avatarIds: ['rnb_01', 'hs_01', 'hs_02'], // Usher, Daft Punk
  },
  {
    id: 'decade-2010s',
    type: 'decade',
    filter: { decade: '2010s' },
    colorFamily: 'blue',
    illustration: 'smartphone',
    avatarIds: ['pop_02', 'edm_01', 'edm_02'], // Ed Sheeran, Avicii, David Guetta
  },
  {
    id: 'decade-2020s',
    type: 'decade',
    filter: { decade: '2020s' },
    colorFamily: 'green',
    illustration: 'earbuds',
    avatarIds: ['reggaeton_01', 'reggaeton_02', 'pop_01'], // Bad Bunny, Rosalía, Taylor Swift
  },
];

/** Stages d'un onglet ('genre' | 'decade'), le Mix en tête. */
export function getStagesOfType(type) {
  return STAGES.filter((s) => s.type === type || s.type === 'all');
}

/** Couleurs de tous les stages thématiques (bandes de la carte Mix). */
export function getThemedStageColors() {
  return [
    ...new Set(STAGES.filter((s) => s.type !== 'all').map((s) => s.colorFamily)),
  ];
}

/** Nom du stage dans la langue courante. */
export function getStageTitle(stageOrId) {
  const id = typeof stageOrId === 'string' ? stageOrId : stageOrId?.id;
  return id ? t(`stages.${id}`) : '';
}

export function getStageById(stageId) {
  return STAGES.find((s) => s.id === stageId) ?? null;
}

/**
 * La question correspond-elle au filtre du stage ? Un champ de la question
 * peut être une liste (morceau de plusieurs genres) : il suffit qu'une des
 * valeurs corresponde.
 */
export function matchesStage(stage, question) {
  return Object.entries(stage?.filter ?? {}).every(([key, value]) => {
    const field = question[key];
    return Array.isArray(field) ? field.includes(value) : field === value;
  });
}

/** Questions du pool qui correspondent au stage. */
export function getStagePool(stageOrId) {
  const stage = typeof stageOrId === 'string' ? getStageById(stageOrId) : stageOrId;
  if (!stage) return [];
  return QUESTION_POOL.filter((q) => matchesStage(stage, q));
}

export function getStageTrackCount(stageOrId) {
  return getStagePool(stageOrId).length;
}

export function isStagePlayable(stageOrId) {
  return getStageTrackCount(stageOrId) >= MIN_STAGE_TRACKS;
}
