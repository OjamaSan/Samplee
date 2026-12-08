// src/context/PlayersContext.js

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { DEFAULT_SETTINGS } from '../config/gameConfig';
import { AVATARS } from '../data/avatars';
import { t } from '../i18n';
import { loadProfile, saveProfile } from '../online/localProfile';

const PlayersContext = createContext(null);

// Mélange simple (Fisher–Yates)
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createInitialPlayers() {
  // On mélange la liste des avatars pour en tirer 2 distincts si possible
  const shuffled = shuffleArray(AVATARS);

  const avatar1 = shuffled[0]?.id ?? null;
  const avatar2 = shuffled[1]?.id ?? avatar1 ?? null;

  return [
    {
      id: '1',
      name: t('players.defaultName', { number: 1 }),
      avatarId: avatar1,
    },
    {
      id: '2',
      name: t('players.defaultName', { number: 2 }),
      avatarId: avatar2,
    },
  ];
}

// Joueur unique du mode solo : on reprend le dernier pseudo / avatar
// utilisé sur cet appareil.
function createSoloPlayer(profile = loadProfile()) {
  return {
    id: 'solo',
    name: profile.name.trim() || t('players.soloName'),
    avatarId: profile.avatarId,
  };
}

/**
 * Partie locale (sur cet appareil) :
 *  - mode : 'single' (un joueur) | 'oneDevice' (plusieurs, à tour de rôle)
 *  - players : joueurs de la partie (en solo, le joueur unique)
 *  - setPlayers : modifie la liste du mode One device
 *  - setSoloProfile({ name, avatarId }) : pseudo / avatar du joueur solo
 *  - settings : réglages de la partie (voir gameConfig)
 */
export function PlayersProvider({ children }) {
  const [localPlayers, setPlayers] = useState(() => createInitialPlayers());
  const [soloPlayer, setSoloPlayer] = useState(() => createSoloPlayer());
  const [mode, setModeState] = useState('oneDevice');

  // En passant en solo, on reprend le pseudo le plus récent
  // (il a pu changer entre-temps dans le mode en ligne).
  const setMode = useCallback((nextMode) => {
    if (nextMode === 'single') setSoloPlayer(createSoloPlayer());
    setModeState(nextMode);
  }, []);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  // Pseudo / avatar choisis pour le solo : mémorisés sur l'appareil
  // (partagés avec le mode en ligne)
  const setSoloProfile = useCallback((profile) => {
    saveProfile(profile);
    setSoloPlayer(createSoloPlayer(profile));
  }, []);

  // Pour générer des IDs uniques pour les nouveaux joueurs
  const nextPlayerIdRef = useRef(3);

  // Mémorisé : les écrans de jeu se réinitialisent quand la liste change
  const soloList = useMemo(() => [soloPlayer], [soloPlayer]);
  const players = mode === 'single' ? soloList : localPlayers;

  return (
    <PlayersContext.Provider
      value={{
        players,
        setPlayers,
        setSoloProfile,
        nextPlayerIdRef,
        mode,
        setMode,
        settings,
        setSettings,
      }}
    >
      {children}
    </PlayersContext.Provider>
  );
}

export function usePlayers() {
  const ctx = useContext(PlayersContext);
  if (!ctx) {
    throw new Error('usePlayers must be used within a PlayersProvider');
  }
  return ctx;
}
