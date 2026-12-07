// app/sampling-check.tsx
//
// Intercalé entre le choix du type de partie et la suite, lors de la
// toute première partie sur l'appareil (voir lib/samplingIntro.js).
// ?type=<type de partie choisi>

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import SamplingCheckScreen from '@/src/screens/sampling/SamplingCheckScreen';
import { usePlayers } from '@/src/context/PlayersContext';
import { openGameType } from '@/src/lib/gameTypeFlow';
import { markSamplingIntroSeen } from '@/src/lib/samplingIntro';

const Screen = SamplingCheckScreen as any;

export default function SamplingCheckRoute() {
  const { type = 'single' } = useLocalSearchParams<{ type?: string }>();
  const { setMode } = usePlayers() as any;

  return (
    <SafeAreaView style={styles.safeArea}>
      <Screen
        solo={type === 'single'}
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/game-type');
        }}
        onWatch={() => router.push({ pathname: '/sampling-video', params: { next: type } })}
        onRead={() => router.push({ pathname: '/sampling-explained', params: { next: type } })}
        onSkip={() => {
          markSamplingIntroSeen();
          openGameType(type, setMode, { replace: true });
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3576C' },
});
