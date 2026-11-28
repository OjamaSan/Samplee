// app/game-type.tsx

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import GameTypeScreen from '@/src/screens/GameTypeScreen';
import { usePlayers } from '@/src/context/PlayersContext';

const GameTypeScreenAny = GameTypeScreen as any;

export default function GameTypeRoute() {
  const { setMode } = usePlayers() as any;

  const handleSelect = (typeId: string) => {
    switch (typeId) {
      case 'single':
        setMode('single');
        router.push('/game-settings');
        break;
      case 'oneDevice':
        setMode('oneDevice');
        router.push('/(tabs)/player-setup');
        break;
      case 'sameRoom':
        router.push('/online');
        break;
      default:
        break;
    }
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
