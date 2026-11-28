// src/components/TwoColumns.js
//
// Deux blocs côte à côte sur grand écran, l'un sous l'autre sur mobile.
// Sur mobile, le bloc de droite prend la hauteur restante : son contenu
// peut ainsi pousser un bouton tout en bas (voir <Spacer />).

import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useLayout } from '../lib/useLayout';

export function TwoColumns({ left, right, gap = 48 }) {
  const { isWide } = useLayout();

  if (isWide) {
    return (
      <View style={[styles.row, { gap }]}>
        <View style={styles.column}>{left}</View>
        <View style={styles.column}>{right}</View>
      </View>
    );
  }

  return (
    <View style={styles.stack}>
      <View>{left}</View>
      <View style={styles.stackRight}>{right}</View>
    </View>
  );
}

/** Espace extensible : colle ce qui suit en bas de l'écran sur mobile. */
export function Spacer({ min = 16 }) {
  return <View style={{ flexGrow: 1, minHeight: min }} />;
}

export default TwoColumns;

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  stack: {
    flexGrow: 1,
  },
  stackRight: {
    flexGrow: 1,
    marginTop: 16,
  },
});
