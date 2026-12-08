// src/i18n/fr.js
//
// Textes de l'interface en français. Mêmes clés que en.js (une clé absente
// ici retombe sur l'anglais). Typographie : espace insécable ( )
// avant ? ! : et dans « ».

export const fr = {
  language: {
    label: 'Langue',
    en: 'EN',
    fr: 'FR',
    enName: 'English',
    frName: 'Français',
  },

  common: {
    back: 'Retour',
    cancel: 'Annuler',
    confirm: 'Confirmer',
    continue: 'Continuer',
    join: 'Rejoindre',
    play: 'Jouer',
    submit: 'Valider',
    change: 'Modifier',
    answer: 'Répondre',
    edit: 'Modifier',
    leave: 'Quitter',
    iDontKnow: 'Je ne sais pas',
    noAnswer: 'Pas de réponse',
    comingSoon: 'Bientôt',
    backToMenu: 'Retour au menu',
    nextQuestion: 'Question suivante',
    seeAnswer: 'Voir la réponse',
    seeScores: 'Voir les scores',
    waitingForHost: 'En attente de l’hôte…',
    waitingHost: 'En attente de l’hôte',
    nickname: 'Pseudo',
    enterName: 'Entre un nom',
    chooseAvatar: 'Choisis un avatar',
    artistName: 'Nom de l’artiste',
    songName: 'Titre du morceau',
    gameUnavailable: 'Cette partie n’est plus disponible.',
    unknownQuestion: 'Question inconnue : {index}',
    unknownCorrection: 'Correction inconnue : {index}',
    noAnswersFound: 'Aucune réponse trouvée pour cette question.',
  },

  home: {
    play: 'Jouer',
    tagline: 'Le quiz ultime du sampling',
    howToPlay: 'Comment jouer ?',
    whatIsSampling: 'C’est quoi le sampling ?',
  },

  howToPlay: {
    title: 'Comment jouer',
    steps: {
      stage: {
        title: 'Choisis un stage',
        text: 'Un genre, une décennie ou le Mix : ses questions sont tirées au hasard à chaque partie.',
        textWithDifficulty:
          'Un genre, une décennie ou le Mix, puis une difficulté : Facile tire plus de gros tubes, Difficile plus de pépites.',
      },
      listen: {
        title: 'Écoute l’extrait',
        text: 'Tu entends un passage du morceau d’origine, souvent bien plus ancien que le tube à trouver.',
      },
      answer: {
        title: 'Trouve le tube',
        text: 'Tape l’artiste et le titre du morceau qui l’a samplé ou rejoué. Pas sûr ? Remplis ce que tu sais.',
      },
      score: {
        title: 'Marque des points',
        text: '1 point pour l’artiste, 1 point pour le titre. Les fautes de frappe sont tolérées, et un seul artiste d’un featuring suffit. Marque deux fois d’affilée pour allumer une série 🔥.',
      },
      reveal: {
        title: 'La révélation',
        text: 'La correction transforme l’extrait étape par étape (vitesse, hauteur) jusqu’à faire apparaître le tube. Si plusieurs morceaux ont repris le même titre, ils comptent tous.',
      },
    },
    modesTitle: 'Les façons de jouer',
    modeName: '{name} : ',
  },

  whatIsSampling: {
    title: 'C’est quoi le sampling ?',
    intro: 'Samplee repose sur le sampling. Tu ne sais pas trop ce que c’est ? Deux façons de le découvrir :',
    watch: {
      title: 'Regarder la vidéo',
      description: 'Une animation de 2 minutes où les Daft Punk font un tube à partir d’un vieux disque.',
    },
    read: {
      title: 'Lire l’explication',
      description: 'Un texte court, lu en une minute.',
    },
  },

  samplingExplained: {
    title: 'Le sampling, expliqué',
    sections: {
      borrow: {
        title: 'Emprunter un bout de musique',
        text: 'Sampler, c’est prendre un morceau d’un enregistrement existant (un riff, un rythme de batterie, une voix) et le réutiliser dans un nouveau titre.',
      },
      transform: {
        title: 'Puis le transformer',
        text: 'Les producteurs le mettent en boucle, l’accélèrent ou le ralentissent, changent sa hauteur, le découpent et y ajoutent leurs rythmes et leurs voix. Le résultat peut sonner très différemment de l’original.',
      },
      example: {
        title: 'Un exemple célèbre',
        text: 'En 2005, les Daft Punk ont construit « Robot Rock » sur l’intro de « Release the Beast », un morceau funk de Breakwater sorti en 1980.',
      },
      interpolation: {
        title: 'Sample ou interpolation ?',
        text: 'Parfois, l’enregistrement d’origine n’est pas réutilisé : la mélodie est rejouée ou rechantée. C’est une interpolation, comme « 7 rings » d’Ariana Grande, construit sur « My Favorite Things ».',
      },
      permission: {
        title: 'Légal, avec autorisation',
        text: 'Pour sampler un morceau, il faut l’autorisation de ceux qui en détiennent les droits, qui touchent en général une part des revenus.',
      },
      game: {
        title: 'Dans Samplee',
        text: 'Tu entends le morceau d’origine. Ta mission : retrouver le tube qui l’a repris, avec 1 point pour l’artiste et 1 point pour le titre.',
      },
    },
    watchVideo: 'Regarder la vidéo',
  },

  samplingVideo: {
    soundOn: 'Vidéo avec son : active le son de ton appareil',
    title: 'C’est quoi le sampling ?',
    play: 'Lancer la vidéo',
    replay: 'Revoir',
    loading: 'Chargement…',
    sampledIn: 'samplé dans',
    speakers: {
      thomas: 'Thomas',
      guyman: 'Guy-Man',
    },
  },

  samplingCheck: {
    title: {
      solo: 'Tu sais ce qu’est le sampling ?',
      group: 'Tout le monde sait ce qu’est le sampling ?',
    },
    text: 'Dans Samplee, tu entends de vieux morceaux et tu dois retrouver les tubes qui les ont samplés. C’est bien plus drôle quand on sait ce qu’est le sampling !',
    recommend: {
      solo: 'Si tu as un doute, on te recommande vivement de regarder d’abord la vidéo de 2 minutes.',
      group: 'Si quelqu’un a un doute, on vous recommande vivement de regarder d’abord la vidéo de 2 minutes, ensemble.',
    },
    watch: 'Regarder la vidéo',
    read: 'Lire l’explication',
    skip: {
      solo: 'Je sais, on joue',
      group: 'On sait, on joue',
    },
    letsPlay: 'On joue !',
  },

  gameType: {
    title: 'Comment veux-tu jouer ?',
    multiplayer: 'Multijoueur',
    types: {
      single: {
        title: 'Solo',
        description: 'Joue tout seul.',
      },
      sameRoom: {
        title: 'Même pièce',
        description:
          'Chacun répond sur son téléphone. L’hôte joue les extraits pour toute la pièce.',
      },
      oneDevice: {
        title: 'Un seul appareil',
        description: 'Les joueurs ou équipes répondent à tour de rôle sur cet appareil.',
      },
      remote: {
        title: 'À distance',
        description: 'Chacun joue de chez soi et écoute sur son propre appareil.',
      },
    },
  },

  settings: {
    title: 'Réglages de la partie',
    stageLength: 'Longueur des manches',
    stageLengthHint:
      'Questions par manche (moins si la manche compte moins de morceaux).',
    timeLimit: 'Limite de temps',
    timeLimitHint: 'Les joueurs doivent répondre avant la fin du compte à rebours.',
    timeLimitSeconds: 'Limite de temps en secondes',
    secondsPerQuestion: 'secondes par question',
    timeLimitRange:
      'Entre {min} et {max} secondes. Le compte à rebours démarre une fois l’extrait écouté jusqu’au bout.',
    yourRole: 'Ton rôle',
    roles: {
      player: {
        title: 'Joueur',
        description: 'Tu joues les extraits et tu réponds comme tout le monde.',
      },
      gameMaster: {
        title: 'Maître du jeu',
        description:
          'Tu joues les extraits et tu animes la partie, mais tu ne réponds pas. Idéal sur un écran projeté.',
      },
    },
    chooseStage: 'Choisir une manche',
  },

  stageSelect: {
    title: 'Choisis une manche',
    empty: 'Aucune manche configurée pour l’instant.',
    difficulty: 'Difficulté',
    tabs: {
      genre: 'Genres',
      decade: 'Décennies',
    },
  },

  difficulty: {
    easy: 'Facile',
    medium: 'Moyen',
    hard: 'Difficile',
  },

  stages: {
    mix: 'Mix',
    'genre-rnb': 'RnB',
    'genre-house': 'House',
    'genre-pop': 'Pop',
    'genre-edm': 'EDM',
    'genre-rap': 'Rap',
    'genre-reggaeton': 'Reggaeton',
    'decade-1990s': 'Années 90',
    'decade-2000s': 'Années 2000',
    'decade-2010s': 'Années 2010',
    'decade-2020s': 'Années 2020',
  },

  stageCard: {
    tracks_one: '{count} morceau',
    tracks_other: '{count} morceaux',
    onlyQuestions: 'Seulement {count} questions dans cette manche',
    discovered: '{discovered} / {total} découverts',
    completed: 'Complété',
  },

  question: {
    prompt: 'Quel morceau a repris ce titre ?',
    originalTrack: 'Morceau original',
    position: '{number}/{count} · {label}',
    playSample: 'Écouter l’extrait',
    nowPlaying: 'Lecture en cours',
    answered: 'A répondu',
    timeUp: 'Temps écoulé !',
    timeUpLocked: 'Temps écoulé ! Réponse verrouillée',
    answerSent: '✓ Réponse envoyée',
    answersCount: 'Réponses {count}/{total}',
    missing_one: '{count} joueur n’a pas encore répondu.',
    missing_other: '{count} joueurs n’ont pas encore répondu.',
    continueAnyway: 'Continuer quand même',
    finishStage: 'Terminer la manche',
    hintTimeUp: 'Temps écoulé ! En attente de l’hôte…',
    hintAllAnswered: 'Tout le monde a répondu ! En attente de l’hôte…',
    hintUntilTimeUp: 'Tu peux modifier ta réponse jusqu’à la fin du temps.',
    hintUntilHost: 'Tu peux modifier ta réponse tant que l’hôte n’est pas passé à la suite.',
    sendError: 'Ta réponse n’a pas pu être envoyée. Réessaie.',
  },

  countdown: {
    timeUp: 'Temps écoulé !',
    timeUpA11y: 'Temps écoulé',
    secondsLeft_one: '{count} seconde restante',
    secondsLeft_other: '{count} secondes restantes',
    secondsToAnswer_one: '{count} seconde pour répondre',
    secondsToAnswer_other: '{count} secondes pour répondre',
  },

  correction: {
    answer: 'Réponse',
    sampled: 'Samplé',
    interpolated: 'Interpolé',
    listenAgain: 'Réécouter',
    revealAnswer: 'Révéler la réponse',
    answerIn: 'Réponse dans {seconds} s',
    answerInPrefix: 'Réponse dans',
    secondsShort: '{seconds}\u00A0s',
    showAnswerNow: 'Révéler maintenant',
    alsoAccepted: 'Aussi acceptés',
    unreleased: 'inédit',
    artist: 'Artiste',
    song: 'Titre',
    pointsHidden: 'Points masqués',
    points_one: '{count} point',
    points_other: '{count} points',
    tweakUp: '{kind} +{value}',
    tweakDown: '{kind} −{value}',
  },

  playback: {
    startNow: 'Lancer maintenant',
    replayForAll: 'Relancer pour tous',
    loading: 'Chargement de l’extrait…',
    samplePlaying: 'Sample en cours',
    correctionPlaying: 'Correction en cours',
    enableSound: 'Activer le son',
  },

  streak: {
    a11y_one: '{count} bonne réponse d’affilée',
    a11y_other: '{count} bonnes réponses d’affilée',
  },

  stageEnd: {
    completed: 'Bravo, tu as\nterminé la manche\n{stage} !',
    startHint: 'Clique sur le bouton\nci-dessous pour lancer\nla correction.',
    hostHint: 'L’hôte va lancer\nla correction.',
    seeAnswers: 'Voir les réponses',
  },

  stageScore: {
    unknownStage: 'Manche inconnue : {stage}',
    title: '{stage} · Scores',
    nextStage: 'Manche suivante',
    endGame: 'Terminer et voir les résultats',
    replay: 'Rejouer cette manche',
    // Ce que tirera la manche rejouée (voir getReplayPreview)
    freshTracks_one: '{count} nouveau morceau',
    freshTracks_other: '{count} nouveaux morceaux',
    plusReplayed_one: '{fresh} + {count} déjà entendu',
    plusReplayed_other: '{fresh} + {count} déjà entendus',
    leftAfter_one: 'encore {count} à découvrir ensuite',
    leftAfter_other: 'encore {count} à découvrir ensuite',
    lastOnes: 'les derniers à découvrir !',
    allDiscovered: 'Tout est découvert ! On reprend d’abord les morceaux ratés.',
  },

  ranking: {
    wins: '{name} remporte {what} !',
    winPlural: '{names} remportent {what} !',
    tie: 'Égalité à {count} !',
    and: ' et ',
    theGame: 'la partie',
    thisStage: 'cette manche',
    soloScore: 'Ta note : {score}/{max}',
    verdicts: {
      perfect: 'Sans faute !',
      excellent: 'Excellent !',
      good: 'Bien joué !',
      fair: 'Pas mal !',
      meh: 'Peut mieux faire…',
      bad: 'Aïe… Retente ta chance !',
    },
  },

  gameEnd: {
    finalScores: 'Scores finaux',
    results: 'Résultats de la partie',
    playAgain: 'Rejouer',
  },

  players: {
    title: 'Choisis le nombre de joueurs/équipes',
    add: 'Ajouter un joueur/une équipe',
    defaultName: 'Joueur {number}',
    soloName: 'Joueur',
    editTitle: 'Modifier le joueur',
    notFound: 'Joueur introuvable.',
    saveChanges: 'Enregistrer',
  },

  online: {
    title: 'Jouer en ligne',
    titleRemote: 'Jouer à distance',
    hostGame: 'Héberger une partie',
    createAGame: 'Créer une partie',
    createGame: 'Créer la partie',
    joinGame: 'Rejoindre une partie',
    orJoin: 'ou rejoins la partie d’un ami',
    codePlaceholder: 'CODE',
    codeA11y: 'Code de la partie',
    nicknameHint: 'Entre un pseudo pour créer ou rejoindre une partie.',
    genericError: 'Une erreur est survenue, réessaie.',
    errors: {
      createFailed: 'Impossible de créer une partie, réessaie.',
      notFound: 'Aucune partie trouvée avec le code {code}.',
      started: 'Cette partie a déjà commencé.',
      full: 'Cette partie est complète.',
      nameTaken:
        'Le nom « {name} » est déjà pris dans cette partie. Choisis-en un autre.',
    },
  },

  lobby: {
    linkCopied: 'Lien copié !',
    shareFailed: 'Impossible de partager le lien.',
    copyFailed: 'Impossible de copier le lien.',
    share: 'Partager',
    copyLink: 'Copier le lien',
    scanToJoin: 'Scanne pour rejoindre',
    gameCode: 'Code de la partie',
    players: 'Joueurs {count}/{max}',
    removePlayer: 'Retirer {name}',
    settings: 'Réglages',
    questionsPerStage: '{count} questions par manche',
    timeLimit: 'Limite de temps : {seconds} secondes par question',
    noTimeLimit: 'Pas de limite de temps',
    hostGameMaster: 'Hôte : maître du jeu (ne répond pas)',
    hostPlays: 'Hôte : joue aussi',
    audioEveryone: 'Son : sur chaque appareil',
    audioHost: 'Son : chez l’hôte',
    startGame: 'Lancer la partie',
    waitingMin: 'En attente d’au moins {count} joueurs…',
    someOffline: 'Certains joueurs sont hors ligne.',
    waitingStart: 'En attente du lancement par l’hôte…',
  },

  playerTags: {
    host: 'hôte',
    gameMaster: 'maître du jeu',
    you: 'toi',
    offline: 'hors ligne',
  },

  room: {
    connectionProblem: 'Problème de connexion',
    notFoundTitle: 'Partie introuvable',
    notFoundText: 'Aucune partie avec le code {code}. Elle est peut-être terminée.',
    startedTitle: 'Partie déjà commencée',
    startedText:
      'Impossible de rejoindre une partie en cours. Demande à l’hôte d’en lancer une nouvelle.',
    fullTitle: 'Partie complète',
    fullText: 'Cette partie compte déjà {max} joueurs.',
    saveSettingsError: 'Impossible d’enregistrer les réglages, réessaie.',
    saveSettings: 'Enregistrer les réglages',
    choosingStage: 'L’hôte choisit une manche…',
    unknownQuestion: 'Question inconnue',
    gameOverTitle: 'Partie terminée',
    gameOverText: 'L’hôte a mis fin à la partie.',
    unknownStateTitle: 'Une erreur est survenue',
    unknownStateText: 'Cette partie est dans un état inconnu.',
    leaveTitle: 'Quitter la partie ?',
    leaveHost: 'Tu es l’hôte : la partie s’arrêtera pour tous les joueurs.',
    leavePlayer:
      'Ton score reste dans le classement. Tu peux revenir avec le lien de la partie.',
    endGame: 'Terminer la partie',
    joinTitle: 'Rejoindre la partie {code}',
    nameTaken: 'Ce nom est déjà pris dans cette partie. Choisis-en un autre.',
    joinError: 'Impossible de rejoindre la partie.',
    pausedTitle: 'Partie en pause',
    pausedText: 'L’hôte a perdu la connexion. La partie reprendra à son retour.',
    reconnectingTitle: 'Connexion perdue',
    reconnectingText:
      'Reconnexion… La partie est en pause pour tout le monde jusqu’à ton retour.',
  },
};
