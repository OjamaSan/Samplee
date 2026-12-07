// app/sampling-explained.tsx
//
// ?next=<type de partie> : ouvert avant une première partie (voir
// sampling-check) ; le bouton du bas lance alors ce type de partie.

import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import SamplingExplainedScreen from '@/src/screens/sampling/SamplingExplainedScreen';
import { usePlayers } from '@/src/context/PlayersContext';
import { useT } from '@/src/i18n';
import { openGameType } from '@/src/lib/gameTypeFlow';
import { markSamplingIntroSeen } from '@/src/lib/samplingIntro';

const Screen = SamplingExplainedScreen as any;

export default function SamplingExplainedRoute() {
  const { next } = useLocalSearchParams<{ next?: string }>();
  const { setMode } = usePlayers() as any;
  const t = useT();

  useEffect(() => {
    markSamplingIntroSeen();
  }, []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <Screen
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        onWatch={() =>
          router.push({ pathname: '/sampling-video', params: next ? { next } : {} })
        }
        playLabel={next ? t('samplingCheck.letsPlay') : undefined}
        onPlay={() => {
          if (next) openGameType(next, setMode, { replace: true });
          else router.replace('/game-type');
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3576C' },
});
