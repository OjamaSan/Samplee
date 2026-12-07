// app/what-is-sampling.tsx

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import WhatIsSamplingScreen from '@/src/screens/sampling/WhatIsSamplingScreen';

const Screen = WhatIsSamplingScreen as any;

export default function WhatIsSamplingRoute() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <Screen
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        onWatch={() => router.push('/sampling-video')}
        onRead={() => router.push('/sampling-explained')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#F3576C' },
});
