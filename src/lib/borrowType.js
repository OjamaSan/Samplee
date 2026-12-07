// src/lib/borrowType.js
//
// Façon dont le morceau à trouver reprend le titre d'origine (champ
// borrowType des questions). Affiché discrètement dans la petite ligne
// au-dessus du titre, à la correction.

import { t } from '../i18n';

// Clé de traduction du libellé de chaque type d'emprunt
const BORROW_LABEL_KEYS = {
  sample: 'correction.sampled',
  interpolation: 'correction.interpolated',
};

/** Libellé du type d'emprunt ("Sampled"…), ou null si inconnu. */
export function getBorrowLabel(question) {
  const key = BORROW_LABEL_KEYS[question?.borrowType ?? 'sample'];
  return key ? t(key) : null;
}

/**
 * Petite ligne au-dessus du titre à la correction : "Original track" avant
 * la révélation, puis "Answer · Sampled" / "Answer · Interpolated".
 */
export function getCorrectionLabel(question, isRevealed) {
  if (!isRevealed) return t('question.originalTrack');
  const borrow = getBorrowLabel(question);
  return borrow ? `${t('correction.answer')} · ${borrow}` : t('correction.answer');
}
