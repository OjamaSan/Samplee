// src/components/AnswerStatusBadge.js
//
// Pastille d'état de réponse d'un joueur :
//  - answered : rond vert plein avec une coche blanche (bien visible)
//  - waiting  : rond en pointillés aux couleurs du stage
//  - offline  : rond gris avec un tiret

import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/theme';

/**
 * Props :
 *  - status : 'answered' | 'waiting' | 'offline'
 *  - palette : palette du stage (pour l'état "waiting")
 *  - size? : diamètre (défaut 30)
 */
export function AnswerStatusBadge({ status, palette, size = 30, style }) {
  const shape = [{ width: size, height: size, borderRadius: size / 2 }, style];

  if (status === 'answered') {
    return (
      <View style={[styles.badge, shape, styles.answered]}>
        <Ionicons name="checkmark" size={size * 0.7} color={theme.colors.green[100]} />
      </View>
    );
  }

  if (status === 'offline') {
    return (
      <View style={[styles.badge, shape, styles.offline]}>
        <Text style={[styles.dash, { color: theme.colors.gray[100] }]}>–</Text>
      </View>
    );
  }

  return (
    <View style={[styles.badge, shape, styles.waiting, { borderColor: palette[300] }]}>
      <Text style={[styles.dots, { color: palette[500] }]}>…</Text>
    </View>
  );
}

export default AnswerStatusBadge;

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  answered: {
    backgroundColor: theme.colors.green[500],
    // petite ombre nette, comme les boutons
    boxShadow: `0px 2px 0px ${theme.colors.green[700]}`,
  },
  offline: {
    backgroundColor: theme.colors.gray[300],
  },
  waiting: {
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  dots: {
    ...theme.typography.bodyMd,
    lineHeight: 16,
  },
  dash: {
    ...theme.typography.bodyMd,
  },
});
