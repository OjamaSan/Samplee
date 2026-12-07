// src/components/LanguageToggle.js
//
// Choix de la langue (EN / FR), en pastille à deux segments. Affiché en
// haut à droite des écrans de menu (voir app/_layout.tsx).

import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LANGUAGES, useLanguage, useT } from '../i18n';
import { theme } from '../theme/theme';

export function LanguageToggle({ style = undefined } = {}) {
  const { language, setLanguage } = useLanguage();
  const t = useT();

  return (
    <View
      style={[styles.pill, style]}
      accessibilityRole="radiogroup"
      accessibilityLabel={t('language.label')}
    >
      {LANGUAGES.map((lang) => {
        const selected = lang === language;
        return (
          <Pressable
            key={lang}
            onPress={() => setLanguage(lang)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={t(`language.${lang}Name`)}
            hitSlop={4}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text style={[styles.text, selected && styles.textSelected]}>
              {t(`language.${lang}`)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export default LanguageToggle;

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 999,
    padding: 3,
    gap: 2,
    boxShadow: '0px 3px 0px rgba(0, 0, 0, 0.18)',
  },
  segment: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  segmentSelected: {
    backgroundColor: theme.colors.rouge[100],
  },
  text: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 13,
    lineHeight: 18,
    color: theme.colors.rouge[100],
    letterSpacing: 0.5,
  },
  textSelected: {
    color: theme.colors.rouge[700],
  },
});
