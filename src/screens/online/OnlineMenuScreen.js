// src/screens/online/OnlineMenuScreen.js
//
// Point d'entrée du mode en ligne (Same room et Remote) : on choisit son
// pseudo / avatar, puis on crée une partie (après en avoir choisi les
// réglages) ou on en rejoint une avec un code. Le type de partie ne change
// que les réglages de départ (voir getDefaultSettingsFor) : celui qui
// rejoint suit les réglages de la partie, quel que soit le menu utilisé.

import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../../components/Button';
import { ProfileForm } from '../../components/ProfileForm';
import {
  ScreenContainer,
  useScrollToEndWhen,
} from '../../components/ScreenContainer';
import { getDefaultSettingsFor } from '../../config/gameConfig';
import { useLayout } from '../../lib/useLayout';
import { loadProfile, saveProfile } from '../../online/localProfile';
import { GameSettingsScreen } from '../GameSettingsScreen';
import {
  createRoom,
  isValidCode,
  joinRoom,
  normalizeCode,
  sanitizeName,
} from '../../online/roomApi';
import { useT } from '../../i18n';
import { theme } from '../../theme/theme';

/**
 * - gameType : 'sameRoom' | 'remote' (voir GAME_TYPES)
 */
export function OnlineMenuScreen({ gameType = 'sameRoom', onBack, onEnterRoom }) {
  const t = useT();
  const [profile, setProfile] = useState(() => loadProfile());
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(null); // 'create' | 'join' | null
  const [error, setError] = useState('');
  // Création d'une partie : on passe d'abord par l'écran des réglages
  const [showSettings, setShowSettings] = useState(false);
  const [settings, setSettings] = useState(() => getDefaultSettingsFor(gameType));
  const scrollRef = useRef(null);
  useScrollToEndWhen(scrollRef, error);
  const { isWide } = useLayout();

  const hasName = sanitizeName(profile.name).length > 0;
  const canJoin = hasName && isValidCode(code);

  const run = async (kind, action) => {
    setError('');
    setBusy(kind);
    try {
      saveProfile(profile);
      const roomCode = await action();
      onEnterRoom?.(roomCode);
    } catch (err) {
      setError(err?.message || t('online.genericError'));
    } finally {
      setBusy(null);
    }
  };

  const handleCreate = () => {
    setError('');
    saveProfile(profile);
    setShowSettings(true);
  };

  const handleConfirmSettings = (next) => {
    setSettings(next);
    run('create', () => createRoom(profile, next));
  };

  const handleJoin = () =>
    run('join', async () => {
      const roomCode = normalizeCode(code);
      await joinRoom(roomCode, profile);
      return roomCode;
    });

  if (showSettings) {
    return (
      <GameSettingsScreen
        settings={settings}
        // Remote : pas de maître du jeu
        showHostRole={settings.audio !== 'everyone'}
        confirmLabel={t('online.createGame')}
        onConfirm={handleConfirmSettings}
        onBack={() => {
          setError('');
          setShowSettings(false);
        }}
        busy={busy === 'create'}
        error={error}
      />
    );
  }

  // Créer ou rejoindre : sous le profil sur mobile, à sa droite sur desktop
  const actions = (
    <>
      {isWide && (
        <Text style={[theme.typography.headingMd, styles.sectionTitle]}>
          {t('online.hostGame')}
        </Text>
      )}
      <Button
        title={t('online.createAGame')}
        variant="solid"
        tone="green"
        size="lg"
        onPress={handleCreate}
        disabled={!hasName || busy !== null}
      />

      <Text
        style={[
          isWide ? theme.typography.headingMd : theme.typography.headingSm,
          isWide ? styles.sectionTitle : styles.orText,
          isWide && styles.sectionTitleSpaced,
        ]}
      >
        {t(isWide ? 'online.joinGame' : 'online.orJoin')}
      </Text>

      <View style={styles.joinRow}>
        <TextInput
          value={code}
          onChangeText={(text) => setCode(normalizeCode(text))}
          placeholder={t('online.codePlaceholder')}
          placeholderTextColor={theme.colors.rouge[300]}
          style={styles.codeInput}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={4}
          onSubmitEditing={() => canJoin && handleJoin()}
          accessibilityLabel={t('online.codeA11y')}
        />
        <View style={styles.joinButtonWrapper}>
          <Button
            title={t('common.join')}
            variant="solid"
            tone="blue"
            size="lg"
            onPress={handleJoin}
            disabled={!canJoin || busy !== null}
          />
        </View>
      </View>

      {!hasName && (
        <Text style={styles.hintText}>
          {t('online.nicknameHint')}
        </Text>
      )}

      {busy && (
        <ActivityIndicator
          style={styles.spinner}
          color={theme.colors.rouge[100]}
        />
      )}

      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </>
  );

  return (
    <ScreenContainer
      scroll
      wide
      scrollRef={scrollRef}
      style={styles.container}
      contentStyle={[styles.scrollContent, isWide && styles.scrollContentWide]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={[styles.headerRow, isWide && styles.headerRowWide]}>
        <View style={styles.backButtonWrapper}>
          <Button
            variant="light"
            tone="rouge"
            size="sm"
            title={t('common.back')}
            onPress={onBack}
          />
        </View>
        <Text
          style={[
            theme.typography.headingLg,
            styles.title,
            isWide && styles.titleWide,
          ]}
        >
          {t(gameType === 'remote' ? 'online.titleRemote' : 'online.title')}
        </Text>
      </View>

      {isWide ? (
        <View style={styles.columns}>
          <View style={styles.column}>
            <ProfileForm profile={profile} onChange={setProfile} />
          </View>
          <View style={styles.column}>{actions}</View>
        </View>
      ) : (
        <>
          <ProfileForm profile={profile} onChange={setProfile} />
          <View style={styles.section}>{actions}</View>
        </>
      )}
    </ScreenContainer>
  );
}

export default OnlineMenuScreen;

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  // Grand écran : bloc moins large que les écrans de jeu, centré verticalement
  scrollContentWide: {
    maxWidth: 960,
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  headerRow: {
    marginBottom: 16,
  },
  headerRowWide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginBottom: 24,
  },
  titleWide: {
    marginTop: 0,
    marginBottom: 0,
  },
  columns: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 48,
  },
  column: {
    flex: 1,
    minWidth: 0,
  },
  sectionTitle: {
    color: theme.colors.rouge[100],
    marginBottom: 12,
  },
  sectionTitleSpaced: {
    marginTop: 32,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
  },
  title: {
    color: theme.colors.rouge[100],
    marginTop: 16,
    marginBottom: 8,
  },
  section: {
    marginTop: 20,
  },
  orText: {
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginTop: 24,
    marginBottom: 12,
  },
  joinRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  codeInput: {
    flex: 1,
    // Sans ça, le navigateur impose une largeur mini (~20 caractères)
    // au champ, qui pousse le bouton Join hors de l'écran sur téléphone.
    minWidth: 0,
    height: 75,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: theme.colors.rouge[700],
    backgroundColor: theme.colors.rouge[100],
    color: theme.colors.rouge[700],
    textAlign: 'center',
    letterSpacing: 8,
    ...theme.typography.headingMd,
  },
  joinButtonWrapper: {
    width: 150,
  },
  hintText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[100],
    textAlign: 'center',
    marginTop: 12,
  },
  spinner: {
    marginTop: 16,
  },
  errorText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[100],
    backgroundColor: theme.colors.rouge[700],
    borderRadius: 12,
    padding: 12,
    marginTop: 16,
    textAlign: 'center',
  },
});
