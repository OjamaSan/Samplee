// app/game-type.tsx

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameTypeScreen from '@/src/screens/GameTypeScreen';
import { usePlayers } from '@/src/context/PlayersContext';
import { openGameType } from '@/src/lib/gameTypeFlow';
import { hasSeenSamplingIntro } from '@/src/lib/samplingIntro';

const GameTypeScreenAny = GameTypeScreen as any;

export default function GameTypeRoute() {
  const { setMode } = usePlayers() as any;

  const handleSelect = (typeId: string) => {
    // Toute première partie sur l'appareil : on s'assure d'abord que tout
    // le monde sait ce qu'est le sampling
    if (!hasSeenSamplingIntro()) {
      router.push({ pathname: '/sampling-check', params: { type: typeId } });
      return;
    }
    openGameType(typeId, setMode);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <GameTypeScreenAny
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        onSelect={handleSelect}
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
