// src/lib/checkAnswer.js

/* =========================
   NORMALISATION
========================= */

// Minuscules, sans accents, sans contenu entre parenthèses, sans ponctuation.
// "Beyoncé (Live)" → "beyonce" ; "Ne-YO" → "neyo" ; "Can't" → "cant"
function normalize(str) {
  return (str || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^the /, '');
}

// Forme compacte utilisée pour la comparaison : "jay z" et "jayz" sont égaux.
function compact(str) {
  return normalize(str).replace(/ /g, '');
}

/* =========================
   LEVENSHTEIN
========================= */

function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[m][n];
}

// Nombre de fautes de frappe tolérées selon la longueur de la réponse officielle.
// Les noms courts doivent être exacts, sinon "Halo" ≈ "Hello", "Dr Dre" ≈ "Drake".
function allowedTypos(length) {
  if (length <= 4) return 0;
  if (length <= 8) return 1;
  if (length <= 13) return 2;
  return 3;
}

// `expected` = la réponse officielle (sert à calculer la tolérance)
function isCloseMatch(given, expected) {
  const g = compact(given);
  const e = compact(expected);
  if (!g || !e) return false;
  return levenshtein(g, e) <= allowedTypos(e.length);
}

/* =========================
   EXTRACTION DES ARTISTES
========================= */

// Réponse officielle : on ne coupe que sur les marqueurs de featuring explicites,
// pour ne pas casser les noms qui contiennent "and" (Florence and the Machine).
const OFFICIAL_SEPARATORS = /\s+(?:ft\.?|feat\.?|featuring)\s+|\s*[&,]\s*/i;

// Réponse joueur : on est plus large sur la façon d'écrire plusieurs artistes.
const USER_SEPARATORS =
  /\s+(?:ft\.?|feat\.?|featuring|and|et|x|with|avec)\s+|\s*[&,+/]\s*/i;

function splitArtists(str, separators) {
  return (str || '')
    .split(separators)
    .map((p) => p.trim())
    .filter(Boolean);
}

/* =========================
   ALIAS
========================= */

// Clé = nom officiel, valeurs = autres façons acceptées de l'écrire.
const RAW_ARTIST_ALIASES = {
  'kanye west': ['kanye', 'ye'],
  eminem: ['slim shady', 'marshall mathers'],
  'britney spears': ['britney'],
  'kendrick lamar': ['kendrick'],
  '2 chainz': ['two chainz'],
  'dr dre': ['dre', 'doctor dre'],
  'snoop dogg': ['snoop', 'snoop doggy dogg', 'snoop lion'],
  'mc hammer': ['hammer'],
  'dj khaled': ['khaled'],
  'nicki minaj': ['nicki'],
  'jason derulo': ['derulo'],
  'thomas bangalter': ['bangalter'],
  'jay-z': ['jay z', 'hov', 'jigga'],
};

const ARTIST_ALIASES = Object.fromEntries(
  Object.entries(RAW_ARTIST_ALIASES).map(([k, v]) => [compact(k), v])
);

/* =========================
   ARTIST CHECK
========================= */

// Noms acceptés pour un artiste officiel : son nom et ses alias
function artistNames(officialArtist) {
  return [officialArtist, ...(ARTIST_ALIASES[compact(officialArtist)] || [])];
}

/**
 * Plusieurs artistes écrits à la suite, sans séparateur :
 * "david guetta neyo" pour "David Guetta ft. Ne-YO & Akon".
 * Vrai si les mots du joueur se découpent entièrement en noms d'artistes
 * officiels (chacun avec la tolérance habituelle aux fautes de frappe).
 * Tous les mots doivent correspondre à un artiste officiel : on ne peut
 * pas citer une liste de noms au hasard en espérant tomber juste.
 */
function isArtistSequence(userPart, officialArtists) {
  const w = words(userPart);
  if (w.length < 2) return false;
  const names = officialArtists.flatMap(artistNames);

  // covered[i] : les i premiers mots se découpent en noms officiels
  const covered = new Array(w.length + 1).fill(false);
  covered[0] = true;
  for (let i = 0; i < w.length; i++) {
    if (!covered[i]) continue;
    for (let j = i + 1; j <= w.length; j++) {
      const chunk = w.slice(i, j).join(' ');
      if (names.some((name) => isCloseMatch(chunk, name))) covered[j] = true;
    }
  }
  return covered[w.length];
}

// Vrai si le joueur a cité au moins un des artistes officiels
// (ex : "Snoop Dogg" suffit pour "Dr Dre ft. Snoop Dogg").
// Les traits d'union des pseudos peuvent être remplacés par un espace ou
// supprimés ("Ne-YO", "ne yo", "neyo") : la comparaison ignore les deux.
function isArtistCorrect(userArtist, correctArtist) {
  if (!userArtist || !correctArtist) return false;

  // match sur la chaîne complète (gère "Florence and the Machine")
  if (isCloseMatch(userArtist, correctArtist)) return true;

  const userArtists = splitArtists(userArtist, USER_SEPARATORS);
  const officialArtists = splitArtists(correctArtist, OFFICIAL_SEPARATORS);

  return userArtists.some(
    (ua) =>
      officialArtists.some((oa) =>
        artistNames(oa).some((name) => isCloseMatch(ua, name))
      ) || isArtistSequence(ua, officialArtists)
  );
}

/* =========================
   COMPARAISON MOT À MOT (TITRES)
========================= */

// Petits mots qu'on peut oublier sans que la réponse devienne fausse
// ("Somebody I Used To Know" pour "Somebody That I Used To Know").
const FILLER_WORDS = new Set([
  'a', 'an', 'the', 'that', 'of', 'and', 'to', 'in', 'on', 'at', 'for',
  'le', 'la', 'les', 'l', 'de', 'du', 'des', 'un', 'une',
]);

function words(str) {
  return normalize(str).split(' ').filter(Boolean);
}

// Mot à mot, avec la même tolérance aux fautes de frappe que pour une
// réponse entière (les mots courts doivent être exacts).
function isWordMatch(given, expected) {
  return levenshtein(given, expected) <= allowedTypos(expected.length);
}

// Mots en trop acceptés, selon la longueur du titre officiel :
// un titre d'un mot doit être donné seul ("Toxic", pas "Toxic baby"),
// sinon 1 mot en trop jusqu'à 3 mots, 2 à partir de 4.
function maxExtraWords(officialCount) {
  if (officialCount <= 1) return 0;
  if (officialCount <= 3) return 1;
  return 2;
}

// Petits mots oubliés acceptés : aucun sur un titre très court,
// 1 jusqu'à 5 mots, 2 au-delà.
function maxMissingFillers(officialCount) {
  if (officialCount <= 2) return 0;
  if (officialCount <= 5) return 1;
  return 2;
}

/**
 * Vrai si les mots du joueur correspondent à ceux du titre officiel, dans
 * l'ordre, à quelques écarts près :
 *  - tous les mots importants du titre sont présents ;
 *  - seuls des petits mots (FILLER_WORDS) peuvent manquer, en nombre limité ;
 *  - quelques mots en trop sont tolérés, mais pas plus (on ne peut pas
 *    écrire une phrase entière qui contiendrait le titre).
 * Ex. pour "Not Like Us" : "They not like us" ✅, "Not like them" ❌.
 */
function isCloseWordSequence(given, expected) {
  const g = words(given);
  const e = words(expected);
  if (!g.length || !e.length) return false;

  const maxMissing = maxMissingFillers(e.length);
  const maxExtra = maxExtraWords(e.length);

  // best[i][j][m] = moins de mots en trop pour aligner les i premiers mots
  // officiels sur les j premiers mots du joueur, avec m petits mots oubliés
  const best = Array.from({ length: e.length + 1 }, () =>
    Array.from({ length: g.length + 1 }, () => new Array(maxMissing + 1).fill(Infinity))
  );
  best[0][0][0] = 0;

  const relax = (i, j, m, value) => {
    if (value < best[i][j][m]) best[i][j][m] = value;
  };

  for (let i = 0; i <= e.length; i++) {
    for (let j = 0; j <= g.length; j++) {
      for (let m = 0; m <= maxMissing; m++) {
        const extra = best[i][j][m];
        if (extra === Infinity) continue;
        // le mot du joueur correspond au mot officiel
        if (i < e.length && j < g.length && isWordMatch(g[j], e[i])) {
          relax(i + 1, j + 1, m, extra);
        }
        // mot en trop chez le joueur
        if (j < g.length && extra < maxExtra) {
          relax(i, j + 1, m, extra + 1);
        }
        // petit mot oublié par le joueur
        if (i < e.length && m < maxMissing && FILLER_WORDS.has(e[i])) {
          relax(i + 1, j, m + 1, extra);
        }
      }
    }
  }

  return best[e.length][g.length].some((extra) => extra <= maxExtra);
}

/* =========================
   SONG CHECK
========================= */

// Un trait d'union compte comme un espace ou comme rien du tout :
// "Hey-Ya", "Hey Ya" et "Heyya" sont équivalents, même avec des mots en plus.
function isSongVariantCorrect(userSong, title) {
  const spaced = (title || '').replace(/-/g, ' ');
  return (
    isCloseMatch(userSong, title) ||
    isCloseWordSequence(userSong, title) ||
    (spaced !== title && isCloseWordSequence(userSong, spaced))
  );
}

// Un titre officiel avec une partie entre parenthèses, comme
// "Lady (Hear Me Tonight)", est accepté sous sa forme courte ("Lady") comme
// sous sa forme complète, avec ou sans parenthèses ("Lady Hear Me Tonight").
function isSongCorrect(userSong, correctSong) {
  if (isSongVariantCorrect(userSong, correctSong)) return true;
  const fullTitle = (correctSong || '').replace(/[()]/g, ' ');
  return fullTitle !== correctSong && isSongVariantCorrect(userSong, fullTitle);
}

/* =========================
   SCORE
========================= */

/**
 * Détail du résultat d'un joueur pour une question.
 * Les points viennent de la MEILLEURE réponse acceptée : on ne peut pas
 * combiner l'artiste d'une réponse et le titre d'une autre.
 * → { score: 0|1|2, artistOk: boolean, songOk: boolean }
 */
function getAnswerResult(ans, question) {
  const empty = { score: 0, artistOk: false, songOk: false };
  if (!ans) return empty;

  const candidates = [
    question.correctAnswer,
    ...(question.acceptedAnswers || []),
  ];

  let best = empty;

  for (const candidate of candidates) {
    const artistOk = isArtistCorrect(ans.artist, candidate.artist);
    const songOk = isSongCorrect(ans.song, candidate.song);
    const score = (artistOk ? 1 : 0) + (songOk ? 1 : 0);

    if (score > best.score) {
      best = { score, artistOk, songOk };
    }
  }

  return best;
}

function computeScoreForPlayer(ans, question) {
  return getAnswerResult(ans, question).score;
}

/* =========================
   EXPORTS
========================= */

export {
  computeScoreForPlayer,
  getAnswerResult,
  isArtistCorrect,
  isCloseMatch,
  isSongCorrect,
  levenshtein,
  normalize,
};
