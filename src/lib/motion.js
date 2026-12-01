// src/lib/motion.js
//
// Réglages communs aux animations.

import { Platform } from 'react-native';

// Le pilote natif n'existe pas sur le web (RN Web l'émule avec un
// avertissement) : on ne l'active que sur iOS / Android.
export const USE_NATIVE_DRIVER = Platform.OS !== 'web';
