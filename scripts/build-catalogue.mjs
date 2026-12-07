// scripts/build-catalogue.mjs
//
// Régénère assets/CATALOGUE.txt à partir des questions (src/data/questions)
// et signale les fichiers audio / pochettes référencés mais absents.
// Usage : npm run catalogue

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const qdir = path.join(root, 'src/data/questions');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'samplejam-catalogue-'));
const files = fs.readdirSync(qdir).filter((f) => /^\d{4}-\d{4}\.js$/.test(f)).sort();
let pool = [];
const missing = [];
for (const f of files) {
  const txt = fs.readFileSync(path.join(qdir, f), 'utf8')
    .replace(/require\('([^']+)'\)/g, (_, p) => JSON.stringify(path.resolve(qdir, p)));
  const out = path.join(tmp, f.replace('.js', '.mjs'));
  fs.writeFileSync(out, txt);
  const mod = await import(out);
  pool = pool.concat(Object.values(mod).flat());
}
const rel = (p) => (p ? path.basename(p) : '—');
for (const q of pool) for (const k of ['audioSource', 'correctionAudioSource', 'coverSource', 'answerCoverSource'])
  if (q[k] && !fs.existsSync(q[k])) missing.push(`${q.ref} ${k} ${q[k]}`);
const refs = pool.map((q) => q.ref);
if (new Set(refs).size !== refs.length) throw new Error('ref en double');
const g = (x) => [].concat(x).join(', ');
const rows = pool.map((q) => [
  q.ref, rel(q.audioSource), rel(q.correctionAudioSource), q.title, q.answerTitle,
  g(q.genre), q.decade, String(q.difficulty), q.borrowType,
  (q.acceptedAnswers ?? []).map((a) => `${a.artist} – ${a.song}${a.year ? ` (${a.year})` : a.unreleased ? ' (inédit)' : ''}`).join(' ; ') || '',
]);
const head = ['N°', 'Sample (mp3)', 'Correction (mp3)', "Morceau d'origine", 'Morceau à trouver', 'Genres', 'Décennie', 'Diff.', 'Emprunt', 'Aussi acceptés'];
const w = head.map((h, i) => Math.max(h.length, ...rows.map((r) => r[i].length)));
const line = (r) => r.map((c, i) => c.padEnd(w[i])).join('  ').trimEnd();
const txt = `SAMPLEJAM — CATALOGUE DES MORCEAUX
==================================

Une ligne par question. Le numéro (N°) nomme tous les fichiers de la question :
  assets/audio/NNNN_sample.mp3          extrait du morceau d'origine (joué pendant la question)
  assets/audio/NNNN_correction.mp3      démonstration de la reprise (joué à la correction)
  assets/images/covers/NNNN_sample.jpg  pochette du morceau d'origine
  assets/images/covers/NNNN_answer.jpg  pochette du morceau à trouver

Numéros à 4 chiffres, attribués dans l'ordre d'ajout, sans lien avec le genre ou
le stage, jamais réattribués. « — » : fichier pas encore disponible.
Difficulté : 1 = tube connu de tous, 3 = pour connaisseurs.
Source : src/data/questions/ (champ ref). Mettre ce fichier à jour à chaque ajout.

${line(head)}
${w.map((n) => '-'.repeat(n)).join('  ')}
${rows.map(line).join('\n')}

${pool.length} questions
`;
fs.writeFileSync(path.join(root, 'assets/CATALOGUE.txt'), txt);
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${pool.length} questions → assets/CATALOGUE.txt`);
if (missing.length) {
  console.error('Fichiers manquants :\n  ' + missing.join('\n  '));
  process.exitCode = 1;
}
