// app/_layout.tsx

import { LanguageToggle } from '@/src/components/LanguageToggle';
import { PlayersProvider } from '@/src/context/PlayersContext';
import { I18nProvider } from '@/src/i18n';
import { getAudioContext } from '@/src/lib/syncedAudio';
import { setAudioModeAsync } from 'expo-audio';
import { useFonts } from 'expo-font';
import { Stack, usePathname } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Écrans de partie : pas de geste "retour" (on ne revient pas sur une
// question déjà jouée, ni sur une correction déjà vue).
const IN_GAME = { gestureEnabled: false };

// Écrans de menu où le choix de la langue est proposé (en haut à droite).
// Pas pendant une partie : les écrans de jeu occupent ce coin.
const LANGUAGE_TOGGLE_ROUTES = [
  '/',
  '/game-type',
  '/how-to-play',
  '/what-is-sampling',
  '/sampling-explained',
  '/sampling-video',
  '/sampling-check',
  '/game-settings',
  '/player-setup',
  '/player-edit',
  '/online',
  '/stage-select',
];

function LanguageToggleOverlay() {
  const pathname = usePathname();
  const insets = useSafeAreaInsets();
  if (!LANGUAGE_TOGGLE_ROUTES.includes(pathname)) return null;
  return (
    <View
      pointerEvents="box-none"
      style={[styles.toggleOverlay, { top: insets.top + 12, right: insets.right + 12 }]}
    >
      <LanguageToggle />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    'Poppins-Regular': require('../assets/fonts/Poppins-Regular.ttf'),
    'Poppins-SemiBold': require('../assets/fonts/Poppins-SemiBold.ttf'),
    'CabinCondensed-Regular': require('../assets/fonts/CabinCondensed-Regular.ttf'),
  });

  useEffect(() => {
    // Sans ça, iOS coupe le son quand le téléphone est en mode silencieux.
    setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
    // Web : le son des parties Remote se débloque au premier appui,
    // n'importe où dans l'app (voir src/lib/syncedAudio.js)
    getAudioContext();
  }, []);

  if (!fontsLoaded) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <ActivityIndicator size="large" color="#fff" />
      </View>
    );
  }

  return (
    <I18nProvider>
      <PlayersProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="round/[roundId]/[questionIndex]" options={IN_GAME} />
          <Stack.Screen name="stage-end/[roundId]" options={IN_GAME} />
          <Stack.Screen name="correction/[roundId]/[questionIndex]" options={IN_GAME} />
          <Stack.Screen name="stage-score/[roundId]" options={IN_GAME} />
          <Stack.Screen name="game-end" options={IN_GAME} />
          <Stack.Screen name="room/[code]" options={IN_GAME} />
        </Stack>
        <LanguageToggleOverlay />
      </PlayersProvider>
    </I18nProvider>
  );
}

const styles = StyleSheet.create({
  toggleOverlay: {
    position: 'absolute',
    zIndex: 10,
  },
});
