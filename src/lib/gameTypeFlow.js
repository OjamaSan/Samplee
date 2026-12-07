// src/lib/gameTypeFlow.js
//
// Suite du parcours une fois le type de partie choisi (voir GAME_TYPES).
// Partagé par l'écran de choix et par les écrans qui peuvent s'intercaler
// avant (question « savez-vous ce qu'est le sampling ? », vidéo…).

import { router } from 'expo-router';

/**
 * - typeId : 'single' | 'oneDevice' | 'sameRoom' | 'remote'
 * - setMode : setMode de PlayersContext (parties locales)
 * - replace : remplacer l'écran courant au lieu d'en empiler un nouveau
 */
export function openGameType(typeId, setMode, { replace = false } = {}) {
  const go = replace ? router.replace : router.push;
  switch (typeId) {
    case 'single':
      setMode('single');
      go('/game-settings');
      break;
    case 'oneDevice':
      setMode('oneDevice');
      go('/(tabs)/player-setup');
      break;
    case 'sameRoom':
      go('/online');
      break;
    case 'remote':
      go({ pathname: '/online', params: { type: 'remote' } });
      break;
    default:
      break;
  }
}
