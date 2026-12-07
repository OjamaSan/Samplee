// app/how-to-play.tsx

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import HowToPlayScreen from '@/src/screens/HowToPlayScreen';

const HowToPlayScreenAny = HowToPlayScreen as any;

export default function HowToPlayRoute() {
  return (
    <SafeAreaView style={styles.safeArea}>
      <HowToPlayScreenAny
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        onPlay={() => router.replace('/game-type')}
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
