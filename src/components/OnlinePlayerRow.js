// src/components/OnlinePlayerRow.js
//
// Ligne joueur pour le mode en ligne : avatar, pseudo, badges
// (hôte, "toi", hors ligne) et une zone d'action optionnelle à droite.

import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { AVATARS } from '../data/avatars';
import { useT } from '../i18n';
import { theme } from '../theme/theme';

function getAvatarSource(avatarId) {
  return AVATARS.find((a) => a.id === avatarId)?.source ?? null;
}

export function OnlinePlayerRow({
  player,
  isMe = false,
  textColor = theme.colors.rouge[700],
  right = null,
  avatarSize = 48,
  // À côté du nom (ex. flamme de série) et dessous (ex. détail des points)
  nameAccessory = null,
  below = null,
}) {
  const t = useT();
  const avatarSource = getAvatarSource(player.avatarId);
  const tags = [
    player.isHost && t(player.isGameMaster ? 'playerTags.gameMaster' : 'playerTags.host'),
    isMe && t('playerTags.you'),
    !player.isConnected && t('playerTags.offline'),
  ].filter(Boolean);
  const sizeStyle = {
    width: avatarSize,
    height: avatarSize,
    borderRadius: Math.round(avatarSize / 4),
    marginRight: avatarSize < 44 ? 8 : 12,
  };

  return (
    <View style={[styles.row, !player.isConnected && styles.offline]}>
      <View style={styles.info}>
        {avatarSource ? (
          <Image source={avatarSource} style={[styles.avatar, sizeStyle]} />
        ) : (
          <View style={[styles.avatar, sizeStyle, styles.avatarPlaceholder]} />
        )}
        <View style={styles.texts}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: textColor }]} numberOfLines={1}>
              {player.name}
            </Text>
            {nameAccessory}
          </View>
          {tags.length > 0 && (
            <Text style={[styles.tags, { color: textColor }]}>
              {tags.join(' · ')}
            </Text>
          )}
          {below}
        </View>
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  offline: {
    opacity: 0.45,
  },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginRight: 12,
    resizeMode: 'cover',
  },
  avatarPlaceholder: {
    backgroundColor: theme.colors.gray[200],
  },
  texts: {
    flex: 1,
    minWidth: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  name: {
    ...theme.typography.bodyMd,
    flexShrink: 1,
  },
  tags: {
    ...theme.typography.bodySmCondensed,
    opacity: 0.8,
  },
});
