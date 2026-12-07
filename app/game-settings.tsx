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
import { useT } from '@/src/i18n';

const GameSettingsScreenAny = GameSettingsScreen as any;

export default function GameSettingsRoute() {
  const { settings, setSettings, mode } = usePlayers() as any;
  const t = useT();

  return (
    <SafeAreaView style={styles.safeArea}>
      <GameSettingsScreenAny
        settings={settings}
        // One device : pas de limite de temps (réponses à tour de rôle)
        showTimeLimit={mode === 'single'}
        confirmLabel={t('settings.chooseStage')}
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/game-type');
        }}
        onConfirm={(next: any) => {
          setSettings(next);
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
