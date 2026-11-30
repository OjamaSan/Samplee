// src/data/questions/index.js
//
// Toutes les questions du jeu, en un seul pool. Les stages ne contiennent
// pas de questions : ce sont des filtres sur ce pool (voir stages.js).
//
// Chaque question porte :
//  - id : identifiant stable « artiste-titre » du morceau à trouver.
//    Ne jamais le renommer : l'historique des parties s'y rattache.
//  - genre : 'rnb' | 'house' | 'pop' | 'edm' | 'rap'
//  - decade : décennie du morceau à trouver ('1990s', '2000s'…)
//  - difficulty : 1 (tube que tout le monde connaît) à 3 (pour connaisseurs),
//    selon la notoriété du morceau à trouver
// Les fichiers restent rangés par genre, par commodité.

import { RNB01_QUESTIONS } from './rnb01';
import { POP01_QUESTIONS } from './pop01';
import { HS01_QUESTIONS } from './hs01';
import { EDM01_QUESTIONS } from './edm01';
import { RAP01_QUESTIONS } from './rap01';

export const QUESTION_POOL = [
  ...RNB01_QUESTIONS,
  ...HS01_QUESTIONS,
  ...POP01_QUESTIONS,
  ...EDM01_QUESTIONS,
  ...RAP01_QUESTIONS,
];

const QUESTIONS_BY_ID = Object.fromEntries(QUESTION_POOL.map((q) => [q.id, q]));

export function getQuestionById(id) {
  return QUESTIONS_BY_ID[id] ?? null;
}
