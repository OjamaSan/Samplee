// app/game-settings.tsx
//
// Réglages d'une partie locale (solo ou One device), avant le choix du stage.

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameSettingsScreen from '@/src/screens/GameSettingsScreen';
import { usePlayers } from '@/src/context/PlayersContext';
import { resetAllResults } from '@/src/data/roundResultsStore';
import { loadProfile } from '@/src/online/localProfile';
import { useT } from '@/src/i18n';

const GameSettingsScreenAny = GameSettingsScreen as any;

export default function GameSettingsRoute() {
  const { settings, setSettings, setSoloProfile, mode } = usePlayers() as any;
  const t = useT();
  const isSolo = mode === 'single';
  // Solo : pseudo / avatar pré-remplis avec les derniers utilisés
  const [initialProfile] = React.useState(() => (isSolo ? loadProfile() : null));

  return (
    <SafeAreaView style={styles.safeArea}>
      <GameSettingsScreenAny
        settings={settings}
        profile={initialProfile}
        // One device : pas de limite de temps (réponses à tour de rôle)
        showTimeLimit={isSolo}
        confirmLabel={t('settings.chooseStage')}
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/game-type');
        }}
        onConfirm={(next: any, profile: any) => {
          setSettings(next);
          if (isSolo && profile) {
            setSoloProfile({
              name: profile.name.replace(/\s+/g, ' ').trim(),
              avatarId: profile.avatarId,
            });
          }
          // Nouvelle partie : on repart sans aucune manche jouée
          resetAllResults();
          router.push('/stage-select');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F3576C',
  },
});
