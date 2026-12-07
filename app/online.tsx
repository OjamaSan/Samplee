// app/online.tsx

import React from 'react';
import { StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import OnlineMenuScreen from '@/src/screens/online/OnlineMenuScreen';

const OnlineMenuScreenAny = OnlineMenuScreen as any;

// ?type=remote : partie à distance (son sur chaque appareil)
export default function OnlineRoute() {
  const { type } = useLocalSearchParams<{ type?: string }>();
  return (
    <SafeAreaView style={styles.safeArea}>
      <OnlineMenuScreenAny
        gameType={type === 'remote' ? 'remote' : 'sameRoom'}
        onBack={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/');
        }}
        onEnterRoom={(code: string) => {
          router.replace({ pathname: '/room/[code]', params: { code } });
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
