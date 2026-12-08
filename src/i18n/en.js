// src/i18n/en.js
//
// Textes de l'interface en anglais (langue de référence : une clé absente
// du français retombe sur l'anglais). Voir src/i18n/index.js.

export const en = {
  language: {
    label: 'Language',
    en: 'EN',
    fr: 'FR',
    enName: 'English',
    frName: 'Français',
  },

  common: {
    back: 'Back',
    cancel: 'Cancel',
    confirm: 'Confirm',
    continue: 'Continue',
    join: 'Join',
    play: 'Play',
    submit: 'Submit',
    change: 'Change',
    answer: 'Answer',
    edit: 'Edit',
    leave: 'Leave',
    iDontKnow: "I don't know",
    noAnswer: 'No answer',
    comingSoon: 'Coming soon',
    backToMenu: 'Back to menu',
    nextQuestion: 'Next question',
    seeAnswer: 'See answer',
    seeScores: 'See scores',
    waitingForHost: 'Waiting for the host…',
    waitingHost: 'Waiting host',
    nickname: 'Nickname',
    enterName: 'Enter a name',
    chooseAvatar: 'Choose an avatar',
    artistName: 'Artist name',
    songName: 'Song name',
    gameUnavailable: 'This game is no longer available.',
    unknownQuestion: 'Unknown question: {index}',
    unknownCorrection: 'Unknown correction: {index}',
    noAnswersFound: 'No answers found for this question.',
  },

  home: {
    play: 'Play',
    tagline: 'The ultimate sampling quiz',
    howToPlay: 'How to play ?',
    whatIsSampling: 'What is sampling?',
  },

  howToPlay: {
    title: 'How to play',
    steps: {
      stage: {
        title: 'Pick a stage',
        text: 'A genre, a decade or the Mix: its questions are drawn at random each game.',
        textWithDifficulty:
          'A genre, a decade or the Mix, then a difficulty: Easy draws more big hits, Hard more deep cuts.',
      },
      listen: {
        title: 'Listen to the sample',
        text: 'You hear an extract of the original track, often much older than the hit you are looking for.',
      },
      answer: {
        title: 'Find the hit',
        text: 'Type the artist and the title of the song that sampled or replayed it. Not sure? Fill in what you know.',
      },
      score: {
        title: 'Score points',
        text: '1 point for the artist, 1 point for the title. Typos are forgiven, and one artist of a featuring is enough. Score twice in a row to light up a 🔥 streak.',
      },
      reveal: {
        title: 'The reveal',
        text: 'The correction transforms the sample step by step (speed, pitch) until the hit appears. If several songs used the same track, they all count.',
      },
    },
    modesTitle: 'Ways to play',
    modeName: '{name}: ',
  },

  whatIsSampling: {
    title: 'What is sampling?',
    intro: 'Samplee is all about sampling. Not sure what it is? Two ways to find out:',
    watch: {
      title: 'Watch the video',
      description: 'A 2-minute animation where Daft Punk make a hit out of an old record.',
    },
    read: {
      title: 'Read the explanation',
      description: 'A short text, read in a minute.',
    },
  },

  samplingExplained: {
    title: 'Sampling, explained',
    sections: {
      borrow: {
        title: 'Borrowing a piece of music',
        text: 'Sampling means taking a piece of an existing recording (a riff, a drum beat, a voice) and reusing it in a new song.',
      },
      transform: {
        title: 'Then transforming it',
        text: 'Producers loop it, speed it up or slow it down, change its pitch, chop it into pieces and add their own beats and vocals. The result can sound very different from the original.',
      },
      example: {
        title: 'A famous example',
        text: 'In 2005, Daft Punk built "Robot Rock" on the intro of "Release the Beast", a 1980 funk track by Breakwater.',
      },
      interpolation: {
        title: 'Sample or interpolation?',
        text: 'Sometimes the original recording is not reused: the melody is replayed or sung again. That is an interpolation, like Ariana Grande\'s "7 rings", built on "My Favorite Things".',
      },
      permission: {
        title: 'Legal, with permission',
        text: 'To sample a song, artists need permission from the people who own it, who usually get a share of the royalties.',
      },
      game: {
        title: 'In Samplee',
        text: 'You hear the original track. Your mission: find the hit that borrowed from it, with 1 point for the artist and 1 point for the title.',
      },
    },
    watchVideo: 'Watch the video',
  },

  samplingVideo: {
    soundOn: 'This video has sound: turn your device sound on',
    title: 'What is sampling?',
    play: 'Play the video',
    replay: 'Watch again',
    loading: 'Loading…',
    sampledIn: 'sampled in',
    speakers: {
      thomas: 'Thomas',
      guyman: 'Guy-Man',
    },
  },

  samplingCheck: {
    title: {
      solo: 'Do you know what sampling is?',
      group: 'Does everyone know what sampling is?',
    },
    text: "In Samplee, you hear old tracks and have to find the hits that sampled them. It's much more fun when you know what sampling is!",
    recommend: {
      solo: "If you're not sure, we strongly recommend watching the 2-minute video first.",
      group: "If anyone isn't sure, we strongly recommend watching the 2-minute video together first.",
    },
    watch: 'Watch the video',
    read: 'Read the explanation',
    skip: {
      solo: "I know, let's play",
      group: "We know, let's play",
    },
    letsPlay: "Let's play!",
  },

  gameType: {
    title: 'How do you want to play?',
    multiplayer: 'Multiplayer',
    types: {
      single: {
        title: 'Single player',
        description: 'Play on your own.',
      },
      sameRoom: {
        title: 'Same room',
        description:
          'Everyone answers on their phone. The host plays the samples for the whole room.',
      },
      oneDevice: {
        title: 'One device',
        description: 'Players or teams take turns answering on this device.',
      },
      remote: {
        title: 'Remote',
        description: 'Everyone plays from home and listens on their own device.',
      },
    },
  },

  settings: {
    title: 'Game settings',
    stageLength: 'Stage length',
    stageLengthHint: 'Questions per stage (fewer if the stage has fewer tracks).',
    timeLimit: 'Time limit',
    timeLimitHint: 'Players must answer before the countdown ends.',
    timeLimitSeconds: 'Time limit in seconds',
    secondsPerQuestion: 'seconds per question',
    timeLimitRange:
      'Between {min} and {max} seconds. The countdown starts once the sample has been played to the end.',
    yourRole: 'Your role',
    roles: {
      player: {
        title: 'Player',
        description: 'You play the samples and answer like everyone else.',
      },
      gameMaster: {
        title: 'Game master',
        description:
          "You play the samples and run the game, but you don't answer. Great for a projected screen.",
      },
    },
    chooseStage: 'Choose a stage',
  },

  stageSelect: {
    title: 'Select stage',
    empty: 'No stages configured yet.',
    difficulty: 'Difficulty',
    tabs: {
      genre: 'Genres',
      decade: 'Decades',
    },
  },

  difficulty: {
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
  },

  stages: {
    mix: 'Mix',
    'genre-rnb': 'RnB',
    'genre-house': 'House',
    'genre-pop': 'Pop',
    'genre-edm': 'EDM',
    'genre-rap': 'Rap',
    'genre-reggaeton': 'Reggaeton',
    'decade-1990s': '90s',
    'decade-2000s': '2000s',
    'decade-2010s': '2010s',
    'decade-2020s': '2020s',
  },

  stageCard: {
    tracks_one: '{count} track',
    tracks_other: '{count} tracks',
    onlyQuestions: 'Only {count} questions in this stage',
    discovered: '{discovered} / {total} discovered',
    completed: 'Completed',
  },

  question: {
    prompt: 'Which song borrowed from this track?',
    originalTrack: 'Original track',
    position: '{number}/{count} · {label}',
    playSample: 'Play sample',
    nowPlaying: 'Now playing',
    answered: 'Answered',
    timeUp: "Time's up!",
    timeUpLocked: "Time's up! Answer locked",
    answerSent: '✓ Answer sent',
    answersCount: 'Answers {count}/{total}',
    missing_one: '{count} player has not answered yet.',
    missing_other: '{count} players have not answered yet.',
    continueAnyway: 'Continue anyway',
    finishStage: 'Finish stage',
    hintTimeUp: "Time's up! Waiting for the host…",
    hintAllAnswered: 'Everyone has answered! Waiting for the host…',
    hintUntilTimeUp: 'You can change your answer until the time is up.',
    hintUntilHost: 'You can change your answer until the host moves on.',
    sendError: 'Your answer could not be sent. Please try again.',
  },

  countdown: {
    timeUp: "Time's up!",
    timeUpA11y: "Time's up",
    secondsLeft_one: '{count} second left',
    secondsLeft_other: '{count} seconds left',
    secondsToAnswer_one: '{count} second to answer',
    secondsToAnswer_other: '{count} seconds to answer',
  },

  correction: {
    answer: 'Answer',
    sampled: 'Sampled',
    interpolated: 'Interpolated',
    listenAgain: 'Listen again',
    revealAnswer: 'Reveal answer',
    answerIn: 'Answer in {seconds}s',
    answerInPrefix: 'Answer in',
    secondsShort: '{seconds}s',
    showAnswerNow: 'Show answer now',
    alsoAccepted: 'Also accepted',
    unreleased: 'unreleased',
    artist: 'Artist',
    song: 'Song',
    pointsHidden: 'Points hidden',
    points_one: '{count} point',
    points_other: '{count} points',
    tweakUp: '{kind} up {value}',
    tweakDown: '{kind} down {value}',
  },

  playback: {
    startNow: 'Start now',
    replayForAll: 'Replay for everyone',
    loading: 'Loading the sample…',
    samplePlaying: 'Sample playing',
    correctionPlaying: 'Correction playing',
    enableSound: 'Enable sound',
  },

  streak: {
    a11y_one: '{count} correct answer in a row',
    a11y_other: '{count} correct answers in a row',
  },

  stageEnd: {
    completed: 'You have\ncompleted the\n{stage}\nstage !',
    startHint: 'Click the button\nbelow to start\ncorrection.',
    hostHint: 'The host will start\nthe correction.',
    seeAnswers: 'See answers',
  },

  stageScore: {
    unknownStage: 'Unknown stage: {stage}',
    title: '{stage} · Scores',
    nextStage: 'Next stage',
    endGame: 'End game & see results',
    replay: 'Play this stage again',
    // What the replayed stage will draw (see getReplayPreview)
    freshTracks_one: '{count} new track',
    freshTracks_other: '{count} new tracks',
    plusReplayed_one: '{fresh} + {count} already heard',
    plusReplayed_other: '{fresh} + {count} already heard',
    leftAfter_one: '{count} more to discover after that',
    leftAfter_other: '{count} more to discover after that',
    lastOnes: 'the last ones to discover!',
    allDiscovered: 'All discovered! Missed tracks come back first.',
  },

  ranking: {
    wins: '{name} wins {what} !',
    winPlural: '{names} win {what} !',
    tie: "It's a {count}-way tie !",
    and: ' and ',
    theGame: 'the game',
    thisStage: 'this stage',
    soloScore: 'Your score: {score}/{max}',
    verdicts: {
      perfect: 'Flawless!',
      excellent: 'Excellent!',
      good: 'Well played!',
      fair: 'Not bad!',
      meh: 'Room for improvement…',
      bad: 'Ouch… Give it another go!',
    },
  },

  gameEnd: {
    finalScores: 'Final scores',
    results: 'Game results',
    playAgain: 'Play again',
  },

  players: {
    title: 'Select the number of players/teams',
    add: 'Add player/team',
    defaultName: 'Player {number}',
    soloName: 'Player',
    editTitle: 'Edit player',
    notFound: 'Player not found.',
    saveChanges: 'Save changes',
  },

  online: {
    title: 'Play online',
    titleRemote: 'Play remotely',
    hostGame: 'Host a game',
    createAGame: 'Create a game',
    createGame: 'Create game',
    joinGame: 'Join a game',
    orJoin: "or join a friend's game",
    codePlaceholder: 'CODE',
    codeA11y: 'Game code',
    nicknameHint: 'Enter a nickname to create or join a game.',
    genericError: 'Something went wrong, please try again.',
    errors: {
      createFailed: 'Could not create a game, please try again.',
      notFound: 'No game found with code {code}.',
      started: 'This game has already started.',
      full: 'This game is full.',
      nameTaken:
        'The name "{name}" is already taken in this game. Please choose another one.',
    },
  },

  lobby: {
    linkCopied: 'Link copied!',
    shareFailed: 'Could not share the link.',
    copyFailed: 'Could not copy the link.',
    share: 'Share',
    copyLink: 'Copy link',
    scanToJoin: 'Scan to join',
    gameCode: 'Game code',
    players: 'Players {count}/{max}',
    removePlayer: 'Remove {name}',
    settings: 'Settings',
    questionsPerStage: '{count} questions per stage',
    timeLimit: 'Time limit: {seconds} seconds per question',
    noTimeLimit: 'No time limit',
    hostGameMaster: 'Host: game master (does not answer)',
    hostPlays: 'Host: plays too',
    audioEveryone: 'Sound: on every device',
    audioHost: "Sound: on the host's device",
    startGame: 'Start game',
    waitingMin: 'Waiting for at least {count} players…',
    someOffline: 'Some players are offline.',
    waitingStart: 'Waiting for the host to start the game…',
  },

  playerTags: {
    host: 'host',
    gameMaster: 'game master',
    you: 'you',
    offline: 'offline',
  },

  room: {
    connectionProblem: 'Connection problem',
    notFoundTitle: 'Game not found',
    notFoundText: 'There is no game with code {code}. It may have ended.',
    startedTitle: 'Game already started',
    startedText: "You can't join a game in progress. Ask the host to start a new one.",
    fullTitle: 'Game full',
    fullText: 'This game already has {max} players.',
    saveSettingsError: 'Could not save the settings, please try again.',
    saveSettings: 'Save settings',
    choosingStage: 'The host is choosing a stage…',
    unknownQuestion: 'Unknown question',
    gameOverTitle: 'Game over',
    gameOverText: 'The host has ended the game.',
    unknownStateTitle: 'Something went wrong',
    unknownStateText: 'This game is in an unknown state.',
    leaveTitle: 'Leave the game?',
    leaveHost: 'You are the host: the game will end for all players.',
    leavePlayer: 'Your score stays in the ranking. You can come back with the game link.',
    endGame: 'End game',
    joinTitle: 'Join game {code}',
    nameTaken: 'This name is already taken in this game. Please choose another one.',
    joinError: 'Could not join the game.',
    pausedTitle: 'Game paused',
    pausedText: "The host has lost connection. The game will resume when they're back.",
    reconnectingTitle: 'Connection lost',
    reconnectingText: "Reconnecting… The game is paused for everyone until you're back.",
  },
};
