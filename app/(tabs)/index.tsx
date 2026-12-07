// app/(tabs)/index.tsx

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { HomeScreen } from '../../src/screens/HomeScreen';

export default function HomeRoute() {
  const handlePlay = () => {
    router.push('/game-type');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <HomeScreen
        onPlay={handlePlay}
        onHowToPlay={() => router.push('/how-to-play')}
        onWhatIsSampling={() => router.push('/what-is-sampling')}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
});
