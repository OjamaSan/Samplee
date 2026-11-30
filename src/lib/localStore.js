// src/lib/localStore.js
//
// Petit stockage local en JSON (localStorage sur le web). Simple confort :
// si le stockage n'est pas disponible (navigation privée, app native),
// lectures et écritures échouent sans bruit.
// Pour une app native, c'est ici qu'il faudra brancher AsyncStorage.

function storage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null;
  }
}

export function readJSON(key, fallback) {
  try {
    const raw = storage()?.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    storage()?.setItem(key, JSON.stringify(value));
  } catch {
    // stockage indisponible : pas grave
  }
}
