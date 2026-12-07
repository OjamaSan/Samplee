// src/data/samplingVideo.js
//
// Script de la vidéo « What is sampling? » : Thomas et Guy-Man (Daft Punk)
// découvrent un disque de 1980 et en font Robot Rock.
//
// Étapes, jouées dans l'ordre :
//  - line : une réplique. speaker : 'thomas' | 'guyman'. subtitles : sous-
//    titres de la réplique, `at` = secondes depuis le début de son audio.
//  - music : un extrait musical, avec sa pochette et un vinyle qui tourne.
//    record : 'original' (Breakwater) ou 'sampler' (Daft Punk).
//    volume? : volume du morceau (0..1), pour l'équilibrer avec l'autre.
//    beat : { bpm, first } : tempo du morceau et instant de son premier
//    temps dans l'extrait (secondes), pour que les persos hochent la tête
//    en rythme (mesurés sur les fichiers audio).
//    fromOriginal? : { seconds, crossfade } : on réécoute d'abord le début
//    de l'original (son vinyle sort), puis fondu enchaîné vers ce morceau
//    (le vinyle de l'original rentre, celui-ci sort).
// duration : durée exacte du fichier audio, en secondes : la mettre à jour
// si un fichier est remplacé (afinfo <fichier> sur macOS).
// Les répliques ont été rognées de leurs blancs (originaux dans
// assets/audio/sampling/_originals, non utilisés par l'app).
// Les morceaux (titres, pochettes, extrait d'origine) viennent de la
// question Robot Rock (voir src/data/questions).

export const SAMPLING_QUESTION_ID = 'daft-punk-robot-rock';

const NB = ' '; // espace insécable avant ? ! : en français

export const SAMPLING_SCRIPT = [
  {
    kind: 'line',
    speaker: 'thomas',
    source: require('../../assets/audio/sampling/line_01.m4a'),
    duration: 7.03,
    subtitles: [
      {
        at: 0,
        en: 'Guy-Man, Guy-Man, look at this amazing record from 1980',
        fr: 'Guy-Man, Guy-Man, regarde ce disque génial de 1980',
      },
      {
        at: 4.19,
        en: "I found in my uncle's basement.",
        fr: 'que j’ai trouvé dans la cave de mon oncle.',
      },
    ],
  },
  {
    kind: 'music',
    record: 'original',
    // source : l'extrait de la question (audioSource)
    duration: 11.78,
    beat: { bpm: 111.75, first: 0.43 },
  },
  {
    kind: 'line',
    speaker: 'guyman',
    source: require('../../assets/audio/sampling/line_02.m4a'),
    duration: 6.34,
    subtitles: [
      {
        at: 0,
        en: 'Oh wow Thomas, the intro sounds great,',
        fr: 'Oh waouh Thomas, l’intro est géniale,',
      },
      {
        at: 2.9,
        en: 'we should sample it and use it in one of our songs.',
        fr: 'on devrait la sampler et l’utiliser dans un de nos morceaux.',
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'thomas',
    source: require('../../assets/audio/sampling/line_03.m4a'),
    duration: 3.81,
    subtitles: [
      {
        at: 0,
        en: "But Guy-Man, isn't that illegal?",
        fr: `Mais Guy-Man, ce n’est pas illégal${NB}?`,
      },
      {
        at: 2.36,
        en: "Isn't that plagiarism?",
        fr: `Ce n’est pas du plagiat${NB}?`,
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'guyman',
    source: require('../../assets/audio/sampling/line_04.m4a'),
    duration: 7.82,
    subtitles: [
      {
        at: 0,
        en: 'No, Thomas, it is called sampling,',
        fr: 'Non, Thomas, ça s’appelle le sampling,',
      },
      {
        at: 2.15,
        en: 'and as long as the original artists give us the permission',
        fr: 'et tant que les artistes d’origine nous donnent la permission',
      },
      {
        at: 5.17,
        en: 'to use their song, we are okay.',
        fr: 'd’utiliser leur morceau, on est dans les règles.',
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'thomas',
    source: require('../../assets/audio/sampling/line_05.m4a'),
    duration: 12.1,
    subtitles: [
      {
        at: 0,
        en: "Well Guy-Man, let's do it then.",
        fr: 'Eh bien Guy-Man, allons-y alors.',
      },
      {
        at: 2.14,
        en: 'You know the intro of that record sounds like rock.',
        fr: 'Tu sais, l’intro de ce disque sonne comme du rock.',
      },
      {
        at: 5.64,
        en: 'Like a rock that a robot would make.',
        fr: 'Comme du rock que ferait un robot.',
      },
      {
        at: 8.7,
        en: 'We could make a song and call it Robot Rock.',
        fr: 'On pourrait en faire un morceau et l’appeler Robot Rock.',
      },
    ],
  },
  {
    kind: 'music',
    record: 'sampler',
    source: require('../../assets/audio/sampling/robot_rock.mp3'),
    duration: 18.05,
    beat: { bpm: 112, first: 0.38 },
    // Robot Rock est mixé ~7 dB plus fort que Breakwater : -6 dB
    volume: 0.5,
    fromOriginal: { seconds: 6, crossfade: 2 },
  },
  {
    kind: 'line',
    speaker: 'guyman',
    source: require('../../assets/audio/sampling/line_06.m4a'),
    duration: 10.4,
    subtitles: [
      {
        at: 0,
        en: 'Great song Thomas, I love it.',
        fr: 'Super morceau Thomas, je l’adore.',
      },
      {
        at: 2.19,
        en: 'You see, that is sampling.',
        fr: 'Tu vois, c’est ça le sampling.',
      },
      {
        at: 4.29,
        en: 'We used an extract from an existing song and modified it',
        fr: 'On a pris un extrait d’un morceau existant et on l’a modifié',
      },
      {
        at: 8.09,
        en: 'to turn it into a new song.',
        fr: 'pour en faire un nouveau morceau.',
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'thomas',
    source: require('../../assets/audio/sampling/line_07.m4a'),
    duration: 7.04,
    subtitles: [
      {
        at: 0,
        en: 'Oh Guy-Man, thank you for the explanation,',
        fr: 'Oh Guy-Man, merci pour l’explication,',
      },
      {
        at: 3.18,
        en: "I didn't know what sampling was,",
        fr: 'je ne savais pas ce qu’était le sampling,',
      },
      {
        at: 5.2,
        en: 'but now I understand better.',
        fr: 'mais maintenant je comprends mieux.',
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'guyman',
    source: require('../../assets/audio/sampling/line_08.m4a'),
    duration: 8.81,
    subtitles: [
      {
        at: 0,
        en: 'You know what would be cool, Thomas?',
        fr: `Tu sais ce qui serait cool, Thomas${NB}?`,
      },
      {
        at: 2.12,
        en: 'A blind test where you have to listen to the original sample',
        fr: 'Un blind test où il faut écouter le sample d’origine',
      },
      {
        at: 5.68,
        en: 'and guess in what song it was used.',
        fr: 'et deviner dans quel morceau il a été utilisé.',
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'thomas',
    source: require('../../assets/audio/sampling/line_09.m4a'),
    duration: 9.88,
    subtitles: [
      {
        at: 0,
        en: "You're right, Guy-Man, that would be an awesome game,",
        fr: 'Tu as raison, Guy-Man, ce serait un jeu génial,',
      },
      {
        at: 3.04,
        en: "but let's face it, we are probably incapable of doing it.",
        fr: 'mais soyons honnêtes, on en est sûrement incapables.',
      },
      {
        at: 6.78,
        en: 'Only a real genius could make such a game.',
        fr: 'Seul un vrai génie pourrait faire un jeu pareil.',
      },
    ],
  },
  {
    kind: 'line',
    speaker: 'guyman',
    source: require('../../assets/audio/sampling/line_10.m4a'),
    duration: 5.46,
    subtitles: [
      {
        at: 0,
        en: 'Yes Thomas, you are probably right.',
        fr: 'Oui Thomas, tu as sûrement raison.',
      },
      {
        at: 2.39,
        en: 'I really hope someday someone will do it.',
        fr: 'J’espère vraiment qu’un jour quelqu’un le fera.',
      },
    ],
  },
];

// ---------- Minutage ----------

/** Entrée de Thomas avant la première réplique (secondes). */
const ENTRANCE = 1.2;
/** Silence entre deux répliques. */
const GAP = 0.35;
/** Le vinyle sort de la pochette avant que la musique démarre. */
const MUSIC_LEAD = 0.9;
/** Le vinyle rentre après la musique, avant la réplique suivante. */
const MUSIC_TAIL = 0.7;
/** Fin de la vidéo après la dernière réplique. */
const OUTRO = 0.8;

/**
 * Étapes avec leur minutage absolu (secondes depuis le début de la vidéo) :
 *  - start / end : l'étape à l'écran (vinyle compris pour la musique)
 *  - audioStart / audioEnd : le son de l'étape
 *  - swapAt (musique avec fromOriginal) : début du fondu, où l'on passe
 *    de l'original au morceau qui l'a samplé
 *  - clips : sons de l'étape, { source, at, offset?, duration?, fadeIn?,
 *    fadeOut?, volume? } (voir lib/audioSequence.js)
 * L'extrait d'origine vient de la question (audioSource).
 * Retourne { steps, clips (ceux de toutes les étapes), total }.
 */
export function buildSamplingTimeline(question) {
  const original = question?.audioSource ?? null;
  let t = ENTRANCE;
  const steps = SAMPLING_SCRIPT.map((step, index) => {
    if (step.kind === 'music') {
      const start = t;
      const audioStart = start + MUSIC_LEAD;
      const source = step.record === 'original' ? original : step.source;
      const volume = step.volume ?? 1;
      let clips;
      let swapAt = null;
      let audioEnd;
      if (step.fromOriginal) {
        const { seconds, crossfade } = step.fromOriginal;
        swapAt = audioStart + seconds;
        audioEnd = swapAt + step.duration;
        clips = [
          { source: original, at: audioStart, duration: seconds + crossfade, fadeOut: crossfade },
          { source, at: swapAt, duration: step.duration, fadeIn: crossfade, volume },
        ];
      } else {
        audioEnd = audioStart + step.duration;
        clips = [{ source, at: audioStart, duration: step.duration, volume }];
      }
      t = audioEnd + MUSIC_TAIL;
      return { ...step, index, start, audioStart, audioEnd, swapAt, end: t, clips };
    }
    const audioStart = t;
    const audioEnd = audioStart + step.duration;
    t = audioEnd + GAP;
    return {
      ...step,
      index,
      start: audioStart,
      audioStart,
      audioEnd,
      end: audioEnd,
      clips: [{ source: step.source, at: audioStart }],
    };
  });
  return {
    steps,
    clips: steps.flatMap((step) => step.clips),
    total: t - GAP + OUTRO,
    entrance: ENTRANCE,
  };
}

/**
 * Disque qui joue à l'instant `time` pendant une étape de musique :
 * 'original' | 'sampler' (null hors musique).
 */
export function getPlayingRecord(step, time) {
  if (step?.kind !== 'music' || time >= step.audioEnd) return null;
  if (step.swapAt != null) return time < step.swapAt ? 'original' : 'sampler';
  return step.record;
}

const ORIGINAL_BEAT = SAMPLING_SCRIPT.find((s) => s.record === 'original')?.beat;

/**
 * Rythme de la musique qui joue à l'instant `time` : { bpm, origin } où
 * origin = instant d'un temps fort dans la vidéo (secondes), ou null hors
 * musique.
 */
export function getGroove(step, time) {
  const record = getPlayingRecord(step, time);
  if (!record) return null;
  if (step.swapAt != null && record === 'original') {
    return { bpm: ORIGINAL_BEAT.bpm, origin: step.audioStart + ORIGINAL_BEAT.first };
  }
  const start = step.swapAt ?? step.audioStart;
  return { bpm: step.beat.bpm, origin: start + step.beat.first };
}

/** Instant où la pochette d'un disque apparaît (début de son premier passage). */
export function getRecordAppearance(steps, record) {
  const times = steps
    .filter((s) => s.kind === 'music')
    .map((s) => {
      if (s.swapAt != null) return record === 'sampler' ? s.swapAt : s.start;
      return s.record === record ? s.start : null;
    })
    .filter((x) => x != null);
  return times.length ? Math.min(...times) : Infinity;
}
