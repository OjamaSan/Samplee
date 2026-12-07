// src/lib/trackTitle.js
//
// Découpe un titre de la forme "Artiste - Morceau (1999)" (tiret simple
// ou demi-cadratin) en { artist, song, year }. Le premier séparateur
// entouré d'espaces sépare l'artiste du morceau : les tirets internes
// ("Jay-Z", "Pat-Rich") ne sont pas concernés. Si le format n'est pas
// reconnu, tout le titre est renvoyé comme nom du morceau.

import { t } from '../i18n';

/** "Avicii – Levels (2011)", ou "(unreleased)" pour un morceau jamais sorti. */
export function formatAcceptedAnswer({ artist, song, year, unreleased } = {}) {
  const when = unreleased ? t('correction.unreleased') : year;
  return `${artist} – ${song}${when ? ` (${when})` : ''}`;
}

export function parseTrackTitle(title = '') {
  const text = String(title).trim();

  let rest = text;
  let year = null;
  const yearMatch = rest.match(/\s*\((\d{4})\)$/);
  if (yearMatch) {
    year = yearMatch[1];
    rest = rest.slice(0, yearMatch.index);
  }

  const sep = rest.match(/\s+[-–—]\s+/);
  if (!sep) return { artist: null, song: rest, year };

  return {
    artist: rest.slice(0, sep.index).trim(),
    song: rest.slice(sep.index + sep[0].length).trim(),
    year,
  };
}
