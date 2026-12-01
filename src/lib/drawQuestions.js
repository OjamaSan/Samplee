// src/lib/drawQuestions.js
//
// Tirage des questions d'un stage.
//  1. Priorité aux questions jamais jouées sur cet appareil, tirées au
//     hasard en favorisant les difficultés du profil choisi.
//  2. S'il n'y en a pas assez, on complète avec les questions déjà jouées :
//     d'abord celles ratées, puis les autres, les plus anciennes en premier.
//  3. L'ordre de jeu final est mélangé.
// Le stage a toujours la longueur demandée, dans la limite des questions
// disponibles.

/**
 * - pool : questions du stage
 * - length : nombre de questions voulu
 * - drawWeights : { [difficulté]: poids } (voir DIFFICULTY_PROFILES)
 * - history : voir loadPlayHistory
 * - random : générateur 0 → 1 (remplaçable dans les tests)
 * Retourne la liste des questions tirées.
 */
export function drawQuestions({
  pool,
  length,
  drawWeights = {},
  history = {},
  random = Math.random,
}) {
  const count = Math.min(length, pool.length);

  const unseen = pool.filter((q) => !history[q.id]);
  const picked = weightedSample(unseen, Math.min(count, unseen.length), drawWeights, random);

  if (picked.length < count) {
    const seen = pool
      .filter((q) => history[q.id])
      .sort((a, b) => {
        const ha = history[a.id];
        const hb = history[b.id];
        if (!!ha.missed !== !!hb.missed) return ha.missed ? -1 : 1;
        return (ha.lastPlayedAt ?? 0) - (hb.lastPlayedAt ?? 0);
      });
    picked.push(...seen.slice(0, count - picked.length));
  }

  return shuffle(picked, random);
}

// Tirage pondéré sans remise (méthode d'Efraimidis-Spirakis) : chaque
// élément reçoit la clé random^(1/poids), on garde les plus grandes.
function weightedSample(items, count, drawWeights, random) {
  return items
    .map((item) => {
      const weight = drawWeights[item.difficulty] ?? 1;
      return { item, key: weight > 0 ? random() ** (1 / weight) : 0 };
    })
    .sort((a, b) => b.key - a.key)
    .slice(0, count)
    .map(({ item }) => item);
}

function shuffle(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
