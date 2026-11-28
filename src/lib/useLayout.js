// src/lib/useLayout.js
//
// Mise en page selon la taille de la fenêtre (et non la plateforme :
// l'app web tourne aussi sur téléphone).
//  - isWide : assez de largeur pour deux colonnes (desktop, tablette paysage)
//  - isLarge : grand écran, on peut agrandir covers et textes
// Se met à jour en direct quand on redimensionne la fenêtre.

import { useWindowDimensions } from 'react-native';

export const WIDE_BREAKPOINT = 960;
export const LARGE_BREAKPOINT = 1200;

// Largeur max du contenu : une colonne sur mobile, deux sur desktop
export const NARROW_MAX_WIDTH = 520;
export const WIDE_MAX_WIDTH = 1100;

export function useLayout() {
  const { width, height } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  return {
    width,
    height,
    isWide,
    isLarge: width >= LARGE_BREAKPOINT,
    contentMaxWidth: isWide ? WIDE_MAX_WIDTH : NARROW_MAX_WIDTH,
  };
}
