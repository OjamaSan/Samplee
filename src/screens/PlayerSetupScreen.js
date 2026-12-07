// src/screens/PlayerSetupScreen.js

import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { useT } from '../i18n';
import { theme } from '../theme/theme';
import { Button } from '../components/Button';
import { ScreenContainer } from '../components/ScreenContainer';
import { usePlayers } from '../context/PlayersContext';
import { SHOW_STAGE_LENGTH_SETTING, normalizeSettings } from '../config/gameConfig';
import { resetAllResults } from '../data/roundResultsStore';
import { AVATARS } from '../data/avatars';
import { useLayout } from '../lib/useLayout';

const MIN_PLAYERS = 2;
const MAX_PLAYERS = 6;

// utilitaire : retrouver la source d'un avatar à partir de son id
function getAvatarSource(avatarId) {
  if (!avatarId) return null;
  const avatar = AVATARS.find((a) => a.id === avatarId);
  return avatar?.source ?? null;
}

// utilitaire : choisir un avatar pour un nouveau joueur
function pickAvatarForNewPlayer(existingPlayers) {
  if (!AVATARS.length) return null;

  const usedAvatarIds = new Set(
    existingPlayers
      .map((p) => p.avatarId)
      .filter(Boolean)
  );

  const availableAvatars = AVATARS.filter(
    (a) => !usedAvatarIds.has(a.id)
  );

  const pool =
    availableAvatars.length > 0 ? availableAvatars : AVATARS;

  const randomIndex = Math.floor(Math.random() * pool.length);
  return pool[randomIndex]?.id ?? null;
}

export function PlayerSetupScreen({ onBack, onConfirm }) {
  const t = useT();
  const { players, setPlayers, nextPlayerIdRef, settings, setSettings } = usePlayers();
  const { isWide } = useLayout();

  const canAddPlayer = players.length < MAX_PLAYERS;
  const canRemovePlayer = players.length > MIN_PLAYERS;

  const isFormValid = useMemo(
    () => players.length >= MIN_PLAYERS,
    [players]
  );

  const handleAddPlayer = () => {
    if (!canAddPlayer) return;

    setPlayers((prev) => {
      const nextDisplayIndex = prev.length + 1;
      const newId = String(nextPlayerIdRef.current++);

      const avatarId = pickAvatarForNewPlayer(prev);

      return [
        ...prev,
        {
          id: newId,
          name: t('players.defaultName', { number: nextDisplayIndex }),
          avatarId,
        },
      ];
    });
  };

  const handleRemovePlayer = (id) => {
    if (!canRemovePlayer) return;
    setPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const handleEditPlayer = (id) => {
    router.push({
      pathname: '/(tabs)/player-edit',
      params: { playerId: id },
    });
  };

  const handleConfirm = () => {
    if (!isFormValid) return;
    // One device : la longueur du stage était le seul réglage. Masquée,
    // l'écran des réglages serait vide : on passe directement aux stages
    // (même départ que la validation des réglages, voir app/game-settings)
    if (!SHOW_STAGE_LENGTH_SETTING) {
      setSettings(normalizeSettings({ ...settings, timeLimit: null }));
      resetAllResults();
      router.push('/stage-select');
      return;
    }
    router.push('/game-settings');
  };

  // Grand écran : deux colonnes de largeur fixe, même quand un joueur
  // est seul sur sa ligne (3e, 5e…), pour qu'il ne prenne pas toute la largeur
  const [gridWidth, setGridWidth] = useState(0);
  const tileWidth = gridWidth ? (gridWidth - GRID_GAP) / 2 : '48%';

  const renderPlayerItem = (item, index) => {
    const avatarSource = getAvatarSource(item.avatarId);

    return (
      <View
        key={item.id}
        style={[
          styles.playerRow,
          // Grand écran : deux joueurs par ligne, encadrés ;
          // mobile : une liste avec séparateurs.
          isWide
            ? [styles.playerTile, { width: tileWidth }]
            : index > 0 && styles.playerRowSeparated,
        ]}
      >
        <View style={styles.playerInfo}>
          {/* Avatar : image si dispo, sinon placeholder gris */}
          {avatarSource ? (
            <Image
              source={avatarSource}
              style={styles.avatarImage}
            />
          ) : (
            <View style={styles.avatarPlaceholder} />
          )}

          <Text style={styles.playerName} numberOfLines={1}>
            {item.name}
          </Text>
        </View>

        <View style={styles.playerActions}>
          {/* Bouton icône bleu (edit) */}
          <Button
            variant="solid"
            tone="blue"
            size="sm"
            onPress={() => handleEditPlayer(item.id)}
            style={styles.iconButton}
            icon={<Text style={styles.iconText}>✎</Text>}
          />

          {/* Bouton icône rouge (delete) – seulement à partir du 3e joueur */}
          {index >= 2 && (
            <Button
              variant="solid"
              tone="rouge"
              size="sm"
              onPress={() => handleRemovePlayer(item.id)}
              style={styles.iconButton}
              icon={<Text style={styles.iconText}>✕</Text>}
            />
          )}
        </View>
      </View>
    );
  };

  const backButton = (
    <View style={styles.backButtonWrapper}>
      <Button
        variant="light"
        tone="rouge"
        size="sm"
        title={t('common.back')}
        onPress={onBack}
      />
    </View>
  );

  const title = (
    <Text
      style={[
        isWide ? theme.typography.headingLg : theme.typography.headingMd,
        styles.title,
        isWide && styles.titleWide,
      ]}
    >
      {t('players.title')}
    </Text>
  );

  return (
    <ScreenContainer
      wide
      style={styles.container}
      contentStyle={isWide && styles.contentWide}
    >
      {/* Back + titre : sur une ligne sur grand écran */}
      {isWide ? (
        <View style={styles.headerRowWide}>
          {backButton}
          {title}
        </View>
      ) : (
        <>
          <View style={styles.headerRow}>{backButton}</View>
          {title}
        </>
      )}

      {/* Liste des joueurs dans un card rouge 100 */}
      <View style={[styles.card, !isWide && styles.cardFill]}>
        <ScrollView
          style={!isWide && styles.listScroll}
          contentContainerStyle={isWide ? styles.grid : null}
          onLayout={
            isWide ? (e) => setGridWidth(e.nativeEvent.layout.width) : undefined
          }
          showsVerticalScrollIndicator={false}
        >
          {players.map(renderPlayerItem)}
        </ScrollView>

        {/* Bouton Add player/team bleu solid, dans le bloc */}
        <View style={styles.addButtonRow}>
          <Button
            title={t('players.add')}
            variant="solid"
            tone="blue"
            size="sm"
            onPress={handleAddPlayer}
            disabled={!canAddPlayer}
            style={styles.addPlayerButton}
          />
          <Text style={styles.counterText}>
            {players.length}/{MAX_PLAYERS}
          </Text>
        </View>
      </View>

      {/* Gros bouton Start game vert solid */}
      <View style={[styles.footer, isWide && styles.footerWide]}>
        <Button
          title={t('common.continue')}
          variant="solid"
          tone="green"
          size="lg"
          onPress={handleConfirm}
          disabled={!isFormValid}
        />
      </View>
    </ScreenContainer>
  );
}

// Écart entre les cartes joueurs (grand écran)
const GRID_GAP = 12;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 20,
  },
  // Grand écran : bloc centré verticalement, moins large que les écrans
  // de jeu (la grille de joueurs n'a pas besoin de plus)
  contentWide: {
    maxWidth: 860,
    justifyContent: 'center',
  },
  headerRow: {
    marginBottom: 12,
  },
  headerRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 24,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.rouge[100],
    marginBottom: 16,
  },
  titleWide: {
    flex: 1,
    marginBottom: 0,
  },
  card: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: 16,
    width: '100%',
    alignSelf: 'center',
  },
  cardFill: {
    flex: 1,
  },
  listScroll: {
    flex: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: GRID_GAP,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  playerRowSeparated: {
    borderTopWidth: 2,
    borderTopColor: theme.colors.rouge[700],
    marginTop: 8,
    paddingTop: 8,
  },
  // Deux par ligne (largeur calculée, voir tileWidth)
  playerTile: {
    borderWidth: 2,
    borderColor: theme.colors.rouge[300],
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: theme.colors.gray[200],
    marginRight: 12,
  },
  avatarImage: {
    width: 48,
    height: 48,
    borderRadius: 12,
    marginRight: 12,
    resizeMode: 'cover',
  },
  playerName: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[700],
    flexShrink: 1,
  },
  playerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconButton: {
    width: 40,
    marginLeft: 8,
  },
  iconText: {
    ...theme.typography.headingSm,
    color: theme.colors.rouge[100],
  },
  addButtonRow: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  addPlayerButton: {
    flex: 1,
    marginRight: 12,
  },
  counterText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[700],
  },
  footer: {
    marginTop: 20,
  },
  footerWide: {
    width: 360,
    alignSelf: 'center',
    marginTop: 28,
  },
});
