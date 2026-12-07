// src/lib/samplingIntro.js
//
// Avant la toute première partie sur un appareil, on demande si tout le
// monde sait ce qu'est le sampling (écran app/sampling-check.tsx). Une
// fois répondu, ou une fois la vidéo ou le texte explicatif vus, on ne le
// redemande plus sur cet appareil.

import { readJSON, writeJSON } from './localStore';

const KEY = 'samplejam.samplingIntroSeen';

export function hasSeenSamplingIntro() {
  return readJSON(KEY, false) === true;
}

export function markSamplingIntroSeen() {
  writeJSON(KEY, true);
}
