// src/i18n/index.js
//
// Traductions de l'interface (anglais / français).
//
//  - Dans un composant : const t = useT(); puis t('home.play'). Le hook
//    abonne le composant au changement de langue (il se redessine).
//  - Hors composant (messages d'erreur levés par roomApi…) : t() exporté
//    directement, qui lit la langue courante au moment de l'appel.
//
// Variables : t('lobby.questionsPerStage', { count: 5 }) remplace {count}.
// Pluriels : si la clé existe en `_one` / `_other`, `count` choisit la
// forme (en français, 0 et 1 sont au singulier).
//
// La langue choisie est mémorisée (localStorage) ; à la première visite,
// on prend celle de l'appareil si c'est le français, sinon l'anglais.

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { readJSON, writeJSON } from '../lib/localStore';
import { en } from './en';
import { fr } from './fr';

export const LANGUAGES = ['en', 'fr'];
const DICTIONARIES = { en, fr };
const STORAGE_KEY = 'samplejam.language';

function detectDeviceLanguage() {
  try {
    const locale =
      (typeof navigator !== 'undefined' && (navigator.languages?.[0] || navigator.language)) ||
      Intl.DateTimeFormat().resolvedOptions().locale ||
      '';
    return String(locale).toLowerCase().startsWith('fr') ? 'fr' : 'en';
  } catch {
    return 'en';
  }
}

function initialLanguage() {
  const saved = readJSON(STORAGE_KEY, null);
  return LANGUAGES.includes(saved) ? saved : detectDeviceLanguage();
}

let currentLanguage = initialLanguage();

export function getLanguage() {
  return currentLanguage;
}

function lookup(dict, key) {
  return key.split('.').reduce((node, part) => (node == null ? node : node[part]), dict);
}

function pluralKey(lang, count) {
  if (lang === 'fr') return Math.abs(count) < 2 ? 'one' : 'other';
  return count === 1 ? 'one' : 'other';
}

/** Traduction dans `lang` ; repli sur l'anglais, puis sur la clé. */
export function translate(lang, key, vars) {
  const dict = DICTIONARIES[lang] ?? en;
  let value;
  if (vars && typeof vars.count === 'number') {
    const form = `${key}_${pluralKey(lang, vars.count)}`;
    value = lookup(dict, form) ?? lookup(en, form);
  }
  if (value == null) value = lookup(dict, key) ?? lookup(en, key);
  if (typeof value !== 'string') return key;
  if (!vars) return value;
  return value.replace(/\{(\w+)\}/g, (match, name) =>
    vars[name] != null ? String(vars[name]) : match
  );
}

/** Traduction dans la langue courante (hors composant). */
export function t(key, vars) {
  return translate(currentLanguage, key, vars);
}

const I18nContext = createContext({
  language: currentLanguage,
  setLanguage: () => {},
});

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(currentLanguage);

  const setLanguage = useCallback((next) => {
    if (!LANGUAGES.includes(next)) return;
    currentLanguage = next;
    writeJSON(STORAGE_KEY, next);
    setLanguageState(next);
  }, []);

  const value = useMemo(() => ({ language, setLanguage }), [language, setLanguage]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** { language, setLanguage } */
export function useLanguage() {
  return useContext(I18nContext);
}

/** Fonction de traduction, qui suit la langue choisie. */
export function useT() {
  const { language } = useContext(I18nContext);
  return useCallback((key, vars) => translate(language, key, vars), [language]);
}
