// src/components/CorrectionNav.js
//
// Boutons de l'hôte sur l'écran de correction.
//  - "Next question" reste désactivé tant que la réponse n'est pas révélée.
//    Pendant l'audio, il affiche le compte à rebours ("Answer in 7s") : on
//    voit pourquoi il est désactivé et quand il s'activera. Une fois la
//    réponse révélée, il s'active, même si l'audio n'est pas fini.
//  - "Show answer now" (secondaire) révèle tout de suite la réponse et les
//    points, ce qui active "Next question". Il s'efface après la révélation.
//
// L'activation est légèrement retardée : un double clic sur "Show answer
// now" ne doit pas passer la correction.

import React, { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useT } from '../i18n';
import { Button } from './Button';

const ENABLE_DELAY_MS = 400;

/** Devient vrai `delay` ms après que `value` soit passé à vrai. */
function useDelayedTrue(value, delay) {
  const [delayed, setDelayed] = useState(value);
  useEffect(() => {
    if (!value) {
      setDelayed(false);
      return undefined;
    }
    const timer = setTimeout(() => setDelayed(true), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return value && delayed;
}

/**
 * Props :
 *  - tone
 *  - nextLabel : "Next question" / "See scores"
 *  - revealed : réponse révélée
 *  - revealSeconds : secondes avant la révélation, ou null hors compte à rebours
 *  - onNext, onRevealNow
 *  - busy : action en cours (désactive tout)
 */
export function CorrectionNav({
  tone,
  nextLabel,
  revealed,
  revealSeconds,
  onNext,
  onRevealNow,
  busy = false,
}) {
  const t = useT();
  const canGoNext = useDelayedTrue(revealed, ENABLE_DELAY_MS);
  const nextTitle =
    !revealed && revealSeconds != null
      ? t('correction.answerIn', { seconds: revealSeconds })
      : nextLabel;

  return (
    <View>
      <Button
        variant="light"
        tone={tone}
        size="lg"
        title={nextTitle}
        onPress={onNext}
        disabled={!canGoNext || busy}
      />
      {/* Masqué après la révélation mais garde sa place : rien ne saute */}
      <View
        style={[styles.skipRow, revealed && styles.hidden]}
        pointerEvents={revealed ? 'none' : 'auto'}
        accessibilityElementsHidden={revealed}
        importantForAccessibility={revealed ? 'no-hide-descendants' : 'auto'}
      >
        <Button
          variant="solid"
          tone={tone}
          size="sm"
          title={t('correction.showAnswerNow')}
          onPress={onRevealNow}
          disabled={busy || revealed}
          style={styles.skipButton}
        />
      </View>
    </View>
  );
}

export default CorrectionNav;

const styles = StyleSheet.create({
  skipRow: {
    alignItems: 'center',
    marginTop: 12,
  },
  hidden: {
    opacity: 0,
  },
  // Largeur fixe : le libellé du Button ne lui donne pas de largeur propre
  skipButton: {
    width: 200,
  },
});
