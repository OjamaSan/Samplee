// src/screens/HomeScreen.js

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';
import { Button } from '../components/Button';
import { ScreenContainer } from '../components/ScreenContainer';
import { getThemedStageColors } from '../data/stages';
import { useT } from '../i18n';
import { USE_NATIVE_DRIVER } from '../lib/motion';

// Nom de l'app : une marque, identique dans toutes les langues
const APP_NAME = 'Samplee';

const LOGO_HEIGHT = 200;
const LOGO_WIDTH = LOGO_HEIGHT * (2155 / 3333); // proportions de l'image
const HALO_SIZE = 230;
// Relief décalé du nom, comme les boutons (une couleur par lettre)
const SHADOW_OFFSET = { width: 0, height: 4 };

export function HomeScreen({ onPlay, onHowToPlay, onWhatIsSampling }) {
  const t = useT();
  return (
    <ScreenContainer scroll style={styles.container} contentStyle={styles.scrollContent}>
      <View style={styles.content}>
        {/* Logo "S" sur son halo, qui flotte doucement */}
        <FloatingLogo />

        <AppName />
        <Text style={styles.tagline}>{t('home.tagline')}</Text>

        {/* Colonne de boutons */}
        <View style={styles.buttonsColumn}>
          <Button
            title={t('home.play')}
            variant="solid"
            tone="green"
            size="lg"
            onPress={onPlay}
          />
          <Button
            title={t('home.howToPlay')}
            variant="light"
            tone="rouge"
            size="lg"
            onPress={onHowToPlay}
          />
          <Button
            title={t('home.whatIsSampling')}
            variant="light"
            tone="rouge"
            size="lg"
            onPress={onWhatIsSampling}
          />
        </View>
      </View>
    </ScreenContainer>
  );
}

// Teinte un peu plus foncée qu'un 500 : 35 % du chemin entre 500 et 700
// (la palette n'a pas de 600)
function shadowColor(family) {
  const a = theme.colors[family][500];
  const b = theme.colors[family][700];
  const channel = (hex, k) => parseInt(hex.slice(1 + k * 2, 3 + k * 2), 16);
  const mixed = [0, 1, 2].map((k) => Math.round(channel(a, k) + (channel(b, k) - channel(a, k)) * 0.35));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

// Nom de l'app : chaque lettre a son ombre décalée, aux couleurs des stages
function AppName() {
  const families = getThemedStageColors();
  return (
    <View style={styles.appNameRow} accessible accessibilityRole="header" accessibilityLabel={APP_NAME}>
      {[...APP_NAME].map((letter, i) => (
        <Text
          key={i}
          style={[
            styles.appName,
            // Ombre complète ici : sur le web, ses propriétés ne se
            // combinent pas entre deux styles
            {
              textShadowColor: shadowColor(families[i % families.length]),
              textShadowOffset: SHADOW_OFFSET,
              textShadowRadius: 0,
            },
          ]}
        >
          {letter}
        </Text>
      ))}
    </View>
  );
}

function FloatingLogo() {
  const float = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 1800, easing: ease, useNativeDriver: USE_NATIVE_DRIVER }),
        Animated.timing(float, { toValue: 0, duration: 1800, easing: ease, useNativeDriver: USE_NATIVE_DRIVER }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [float]);

  return (
    <View style={styles.logoArea}>
      <View style={styles.haloOuter} />
      <View style={styles.haloInner} />
      <Animated.View
        style={{
          transform: [{ translateY: float.interpolate({ inputRange: [0, 1], outputRange: [4, -8] }) }],
        }}
      >
        <Image
          source={require('../../assets/images/logo-samplejam.png')}
          style={styles.logoImage}
          accessibilityLabel={APP_NAME}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // fond de la page
  container: {
    flex: 1,
    backgroundColor: theme.app.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  // contenu centré dans la zone maxWidth=500 (gérée par ScreenContainer)
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoArea: {
    width: HALO_SIZE * 1.25,
    height: HALO_SIZE * 1.25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  // Halo clair en deux anneaux, derrière le logo
  haloOuter: {
    position: 'absolute',
    width: HALO_SIZE * 1.25,
    height: HALO_SIZE * 1.25,
    borderRadius: (HALO_SIZE * 1.25) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  haloInner: {
    position: 'absolute',
    width: HALO_SIZE,
    height: HALO_SIZE,
    borderRadius: HALO_SIZE / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.14)',
  },
  logoImage: {
    width: LOGO_WIDTH,
    height: LOGO_HEIGHT,
    resizeMode: 'contain',
  },
  appNameRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  appName: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 44,
    lineHeight: 52,
    color: theme.colors.rouge[100],
  },
  tagline: {
    ...theme.typography.bodySmCondensed,
    fontSize: 18,
    lineHeight: 22,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 36,
  },
  buttonsColumn: {
    alignSelf: 'stretch',
    gap: 16,
  },
});
