// src/data/questions/index.js
//
// Toutes les questions du jeu, en un seul pool. Les stages ne contiennent
// pas de questions : ce sont des filtres sur ce pool (voir stages.js).
//
// Chaque question porte :
//  - id : identifiant stable « artiste-titre » du morceau à trouver.
//    Ne jamais le renommer : l'historique des parties s'y rattache.
//  - ref : numéro de la question, qui nomme ses fichiers (voir plus bas)
//  - genre : 'rnb' | 'house' | 'pop' | 'edm' | 'rap' | 'reggaeton', ou une
//    liste si le morceau appartient à plusieurs genres (ex. ['pop', 'reggaeton']) :
//    il apparaît alors dans le stage de chacun de ces genres
//  - decade : décennie du morceau à trouver ('1990s', '2000s'…)
//  - acceptedAnswers? : autres morceaux qui reprennent le même titre, acceptés
//    au même titre que la réponse principale et listés à la révélation
//    ("Also accepted") : { artist, song, year } ou { artist, song,
//    unreleased: true }. Les fautes de frappe et variantes d'écriture sont
//    déjà tolérées par checkAnswer : pas besoin de les lister ici.
//  - difficulty : 1 (tube que tout le monde connaît) à 3 (pour connaisseurs),
//    selon la notoriété du morceau à trouver
//  - borrowType : comment le morceau à trouver reprend le titre d'origine,
//    mentionné discrètement à la correction (voir borrowType.js) :
//    'sample' (l'enregistrement d'origine est réutilisé) ou 'interpolation'
//    (la mélodie est rejouée). D'autres types (cover, remix…) pourront s'y
//    ajouter.
//
// ---------- Numérotation et fichiers ----------
// Chaque question reçoit un numéro global à 4 chiffres (ref : '0001',
// '0002'…), attribué dans l'ordre d'ajout, sans lien avec le genre, la
// décennie ou le stage. Un numéro n'est jamais réattribué, même si la
// question est retirée. Tous les fichiers de la question portent ce numéro :
//   assets/audio/0001_sample.mp3         extrait du morceau d'origine
//   assets/audio/0001_correction.mp3     démonstration de la reprise
//   assets/images/covers/0001_sample.jpg pochette du morceau d'origine
//   assets/images/covers/0001_answer.jpg pochette du morceau à trouver
// Les questions sont réparties par tranches de 100 numéros
// (0001-0100.js, 0101-0200.js…), dans l'ordre des numéros.
// assets/CATALOGUE.txt liste chaque numéro avec ses morceaux : le mettre à
// jour à chaque ajout.

import { HIDE_QUESTIONS_WITHOUT_CORRECTION } from '../../config/gameConfig';
import { QUESTIONS_0001_0100 } from './0001-0100';

/** Toutes les questions, jouables ou non. */
export const ALL_QUESTIONS = [...QUESTIONS_0001_0100];

/**
 * Questions en jeu : celles que les stages proposent. Sans correction,
 * une question peut en être retirée (voir HIDE_QUESTIONS_WITHOUT_CORRECTION).
 */
export const QUESTION_POOL = HIDE_QUESTIONS_WITHOUT_CORRECTION
  ? ALL_QUESTIONS.filter((q) => q.correctionAudioSource)
  : ALL_QUESTIONS;

// Recherche sur toutes les questions : une partie en cours ou l'historique
// peut citer une question retirée du jeu depuis
const QUESTIONS_BY_ID = Object.fromEntries(ALL_QUESTIONS.map((q) => [q.id, q]));

export function getQuestionById(id) {
  return QUESTIONS_BY_ID[id] ?? null;
}
