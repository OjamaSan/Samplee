// src/screens/online/LobbyView.js
//
// Salle d'attente : code de la partie, lien à partager, joueurs qui
// arrivent en direct, réglages de la partie. Seul l'hôte peut modifier
// les réglages et lancer la partie.
//  - mobile : code et QR côte à côte, puis joueurs et réglages ; le bouton
//    de lancement (ou le message d'attente) reste visible en bas de l'écran
//  - grand écran : partage à gauche ; joueurs, réglages et lancement à
//    droite, centrés verticalement

import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Button } from '../../components/Button';
import { OnlinePlayerRow } from '../../components/OnlinePlayerRow';
import { QRCodeView } from '../../components/QRCodeView';
import { ScreenContainer } from '../../components/ScreenContainer';
import { useLayout } from '../../lib/useLayout';
import { kickPlayer, MAX_PLAYERS, MIN_PLAYERS } from '../../online/roomApi';
import { copyRoomLink, getRoomLink, shareRoom } from '../../online/share';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

/**
 * - players : tous les inscrits (hôte compris)
 * - competitors : ceux qui répondent (sans l'hôte s'il est maître du jeu)
 * - settings : réglages de la partie (voir gameConfig)
 */
export function LobbyView({
  code,
  uid,
  isHost,
  players,
  competitors,
  settings,
  onEditSettings,
  onStart,
  onLeave,
}) {
  const t = useT();
  const { isWide } = useLayout();
  const [shareFeedback, setShareFeedback] = useState('');

  const connectedCount = players.filter((p) => p.isConnected).length;
  const canStart = competitors.length >= MIN_PLAYERS;
  const link = getRoomLink(code);

  const handleShare = async () => {
    const result = await shareRoom(code);
    if (result === 'copied') setShareFeedback(t('lobby.linkCopied'));
    else if (result === 'failed') setShareFeedback(t('lobby.shareFailed'));
    else setShareFeedback('');
  };

  const handleCopy = async () => {
    const ok = await copyRoomLink(code);
    setShareFeedback(t(ok ? 'lobby.linkCopied' : 'lobby.copyFailed'));
  };

  // ------- Partage : code, QR, lien -------
  const shareButtons = (
    <View style={[styles.shareButtons, isWide && styles.shareButtonsWide]}>
      <Button
        variant="light"
        tone="rouge"
        size="sm"
        title={t('lobby.share')}
        onPress={handleShare}
        style={isWide ? styles.shareButtonWide : null}
      />
      <Button
        variant="light"
        tone="rouge"
        size="sm"
        title={t('lobby.copyLink')}
        onPress={handleCopy}
        style={isWide ? styles.shareButtonWide : null}
      />
    </View>
  );

  const qr = (size) => (
    <View style={styles.qrWrapper}>
      <QRCodeView value={link} size={size} color={theme.colors.rouge[900]} />
      <Text style={styles.qrHint}>{t('lobby.scanToJoin')}</Text>
    </View>
  );

  const shareBlock = isWide ? (
    <View style={styles.shareWide}>
      <Text style={[theme.typography.headingSm, styles.codeLabel]}>{t('lobby.gameCode')}</Text>
      <Text style={[styles.code, styles.codeWide]}>{code}</Text>
      {qr(220)}
      <Text style={styles.linkText}>{link}</Text>
      {shareButtons}
      {!!shareFeedback && <Text style={styles.feedbackText}>{shareFeedback}</Text>}
    </View>
  ) : (
    <View>
      <View style={styles.shareRow}>
        {qr(120)}
        <View style={styles.shareSide}>
          <Text style={[theme.typography.headingSm, styles.codeLabel]}>
            {t('lobby.gameCode')}
          </Text>
          <Text style={styles.code} adjustsFontSizeToFit numberOfLines={1}>
            {code}
          </Text>
          {shareButtons}
        </View>
      </View>
      <Text style={styles.linkText} numberOfLines={1}>
        {link}
      </Text>
      {!!shareFeedback && <Text style={styles.feedbackText}>{shareFeedback}</Text>}
    </View>
  );

  // ------- Joueurs -------
  const playersCard = (
    <View style={styles.card}>
      <Text style={[theme.typography.bodyMd, styles.cardTitle]}>
        {t('lobby.players', { count: competitors.length, max: MAX_PLAYERS })}
      </Text>

      {players.map((player, index) => (
        <View key={player.id}>
          <OnlinePlayerRow
            player={player}
            isMe={player.id === uid}
            avatarSize={40}
            right={
              isHost && player.id !== uid ? (
                <TouchableOpacity
                  onPress={() => kickPlayer(code, player.id)}
                  style={styles.kickButton}
                  accessibilityLabel={t('lobby.removePlayer', { name: player.name })}
                >
                  <Text style={styles.kickText}>✕</Text>
                </TouchableOpacity>
              ) : null
            }
          />
          {index < players.length - 1 && <View style={styles.separator} />}
        </View>
      ))}
    </View>
  );

  // ------- Réglages (visibles par tous, modifiables par l'hôte) -------
  const settingsCard = (
    <View style={[styles.card, styles.settingsCard]}>
      <View style={styles.settingsTexts}>
        <Text style={[theme.typography.bodyMd, styles.settingsTitle]}>
          {t('lobby.settings')}
        </Text>
        <Text style={styles.settingsLine}>
          {t('lobby.questionsPerStage', { count: settings.stageLength })}
        </Text>
        <Text style={styles.settingsLine}>
          {settings.timeLimit != null
            ? t('lobby.timeLimit', { seconds: settings.timeLimit })
            : t('lobby.noTimeLimit')}
        </Text>
        {settings.audio !== 'everyone' && (
          <Text style={styles.settingsLine}>
            {settings.hostRole === 'gameMaster'
              ? t('lobby.hostGameMaster')
              : t('lobby.hostPlays')}
          </Text>
        )}
        <Text style={styles.settingsLine}>
          {t(settings.audio === 'everyone' ? 'lobby.audioEveryone' : 'lobby.audioHost')}
        </Text>
      </View>
      {isHost && (
        <Button
          variant="solid"
          tone="rouge"
          size="sm"
          title={t('common.edit')}
          onPress={onEditSettings}
          style={styles.editButton}
        />
      )}
    </View>
  );

  // ------- Lancement (toujours visible) -------
  const footer = (
    <View style={styles.footer}>
      {isHost ? (
        <>
          <Button
            title={t('lobby.startGame')}
            variant="solid"
            tone="green"
            size="lg"
            onPress={onStart}
            disabled={!canStart}
          />
          {!canStart && (
            <Text style={styles.hintText}>
              {t('lobby.waitingMin', { count: MIN_PLAYERS })}
            </Text>
          )}
          {canStart && connectedCount < players.length && (
            <Text style={styles.hintText}>{t('lobby.someOffline')}</Text>
          )}
        </>
      ) : (
        <Text style={[theme.typography.headingSm, styles.waitingText]}>
          {t('lobby.waitingStart')}
        </Text>
      )}
    </View>
  );

  const leaveButton = (
    <View style={styles.leaveButtonWrapper}>
      <Button variant="light" tone="rouge" size="sm" title={t('common.leave')} onPress={onLeave} />
    </View>
  );

  if (isWide) {
    return (
      <ScreenContainer
        wide
        style={styles.container}
        contentStyle={[styles.content, styles.contentWide]}
      >
        {leaveButton}
        <View style={styles.columns}>
          <View style={[styles.column, styles.columnCentered]}>{shareBlock}</View>
          <View style={styles.column}>
            <ScrollView
              style={styles.scroll}
              contentContainerStyle={[styles.scrollContent, styles.scrollContentCentered]}
              showsVerticalScrollIndicator={false}
            >
              {playersCard}
              {settingsCard}
              {footer}
            </ScrollView>
          </View>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer style={styles.container} contentStyle={styles.content}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {leaveButton}
        {shareBlock}
        {playersCard}
        {settingsCard}
      </ScrollView>
      {footer}
    </ScreenContainer>
  );
}

export default LobbyView;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  content: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 16,
  },
  contentWide: {
    maxWidth: 1000,
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    gap: 16,
    paddingBottom: 8,
  },
  scrollContentCentered: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  leaveButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
  },
  columns: {
    flex: 1,
    flexDirection: 'row',
    gap: 48,
    marginTop: 16,
    minHeight: 0,
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  columnCentered: {
    justifyContent: 'center',
  },

  // Partage
  shareRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  shareSide: {
    flex: 1,
    minWidth: 0,
  },
  shareWide: {
    alignItems: 'center',
  },
  codeLabel: {
    color: theme.colors.rouge[100],
  },
  code: {
    ...theme.typography.headingLg,
    fontSize: 44,
    lineHeight: 54,
    letterSpacing: 6,
    color: theme.colors.rouge[100],
    marginBottom: 4,
  },
  codeWide: {
    fontSize: 72,
    lineHeight: 84,
    letterSpacing: 14,
    marginBottom: 12,
  },
  shareButtons: {
    gap: 8,
  },
  shareButtonsWide: {
    flexDirection: 'row',
    gap: 12,
  },
  shareButtonWide: {
    width: 150,
  },
  linkText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[200],
    marginTop: 8,
    marginBottom: 8,
    textAlign: 'center',
  },
  qrWrapper: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 8,
    paddingBottom: 6,
  },
  qrHint: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[700],
    marginTop: 2,
  },
  feedbackText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[100],
    textAlign: 'center',
  },

  // Cartes joueurs et réglages
  card: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  cardTitle: {
    color: theme.colors.rouge[700],
    marginBottom: 10,
  },
  separator: {
    height: 2,
    backgroundColor: theme.colors.rouge[200],
    marginVertical: 8,
  },
  kickButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: theme.colors.rouge[500],
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  kickText: {
    color: theme.colors.rouge[100],
    fontSize: 14,
  },
  settingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingsTexts: {
    flex: 1,
  },
  settingsTitle: {
    color: theme.colors.rouge[700],
    marginBottom: 4,
  },
  settingsLine: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[900],
  },
  editButton: {
    width: 90,
  },

  // Lancement
  footer: {
    paddingTop: 12,
  },
  hintText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginTop: 8,
  },
  waitingText: {
    color: theme.colors.rouge[100],
    textAlign: 'center',
  },
});
