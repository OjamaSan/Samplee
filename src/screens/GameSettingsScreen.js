// src/screens/GameSettingsScreen.js
//
// Réglages de la partie, choisis par l'hôte avant de commencer :
//  - nombre de questions par stage
//  - limite de temps pour répondre (facultative, en secondes)
//  - rôle de l'hôte (parties en ligne) : joueur ou maître du jeu
// Utilisé en local (avant le choix du stage) et en ligne (avant de créer
// la partie, puis depuis la salle d'attente).

import React, { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Button } from '../components/Button';
import { ScreenContainer } from '../components/ScreenContainer';
import {
  clampTimeLimit,
  normalizeSettings,
  STAGE_LENGTHS,
  TIME_LIMIT_DEFAULT,
  TIME_LIMIT_MAX,
  TIME_LIMIT_MIN,
} from '../config/gameConfig';
import { theme } from '../theme/theme';

const HOST_ROLE_OPTIONS = [
  {
    id: 'player',
    title: 'Player',
    description: 'You play the samples and answer like everyone else.',
  },
  {
    id: 'gameMaster',
    title: 'Game master',
    description:
      "You play the samples and run the game, but you don't answer. Great for a projected screen.",
  },
];

/**
 * Props :
 *  - settings : réglages de départ (voir gameConfig)
 *  - showHostRole : affiche le choix du rôle de l'hôte (parties en ligne)
 *  - showTimeLimit : affiche la limite de temps (pas en One device : les
 *    joueurs répondent à tour de rôle, le dernier aurait moins de temps)
 *  - confirmLabel : libellé du bouton principal
 *  - onConfirm(settings) : réglages validés
 *  - onBack()
 *  - busy, error : envoi en cours / message d'erreur (parties en ligne)
 */
export function GameSettingsScreen({
  settings: initialSettings,
  showHostRole = false,
  showTimeLimit = true,
  confirmLabel = 'Continue',
  onConfirm,
  onBack,
  busy = false,
  error = '',
}) {
  const initial = normalizeSettings(initialSettings);
  const [timeLimitOn, setTimeLimitOn] = useState(initial.timeLimit != null);
  const [secondsText, setSecondsText] = useState(
    String(initial.timeLimit ?? TIME_LIMIT_DEFAULT)
  );
  const [hostRole, setHostRole] = useState(initial.hostRole);
  const [stageLength, setStageLength] = useState(initial.stageLength);

  const seconds = Number(secondsText);
  const secondsValid =
    secondsText.trim() !== '' &&
    Number.isFinite(seconds) &&
    seconds >= TIME_LIMIT_MIN &&
    seconds <= TIME_LIMIT_MAX;

  // En quittant le champ, on ramène la valeur dans les bornes
  const handleSecondsBlur = () => {
    setSecondsText(String(clampTimeLimit(secondsText || TIME_LIMIT_DEFAULT)));
  };

  const handleConfirm = () => {
    onConfirm?.(
      normalizeSettings({
        timeLimit: showTimeLimit && timeLimitOn ? clampTimeLimit(secondsText) : null,
        stageLength,
        hostRole,
      })
    );
  };

  return (
    <ScreenContainer
      scroll
      style={styles.container}
      contentStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.backButtonWrapper}>
        <Button
          variant="light"
          tone="rouge"
          size="sm"
          title="Back"
          onPress={onBack}
          disabled={busy}
        />
      </View>

      <Text style={[theme.typography.headingLg, styles.title]}>
        Game settings
      </Text>

      {/* Durée du stage */}
      <View style={styles.card}>
        <Text style={[theme.typography.headingSm, styles.cardTitle]}>
          Stage length
        </Text>
        <Text style={styles.cardText}>
          Questions per stage (fewer if the stage has fewer tracks).
        </Text>
        <SegmentedControl
          options={STAGE_LENGTHS.map((n) => ({ id: n, title: String(n) }))}
          value={stageLength}
          onChange={setStageLength}
          label="Stage length"
        />
      </View>

      {/* Limite de temps */}
      {showTimeLimit && (
        <View style={styles.card}>
          <View style={styles.switchRow}>
            <View style={styles.switchTexts}>
              <Text style={[theme.typography.headingSm, styles.cardTitle]}>
                Time limit
              </Text>
              <Text style={styles.cardText}>
                Players must answer before the countdown ends.
              </Text>
            </View>
            <Switch
              value={timeLimitOn}
              onValueChange={setTimeLimitOn}
              trackColor={{
                false: theme.colors.rouge[300],
                true: theme.colors.green[500],
              }}
              thumbColor={theme.colors.rouge[100]}
              // Web : couleur du rond quand l'interrupteur est activé
              activeThumbColor={theme.colors.rouge[100]}
              accessibilityLabel="Time limit"
            />
          </View>

          {timeLimitOn && (
            <View style={styles.secondsBlock}>
              <View style={styles.secondsRow}>
                <TextInput
                  value={secondsText}
                  onChangeText={(text) => setSecondsText(text.replace(/[^0-9]/g, ''))}
                  onBlur={handleSecondsBlur}
                  keyboardType="number-pad"
                  inputMode="numeric"
                  maxLength={3}
                  style={[styles.secondsInput, !secondsValid && styles.inputInvalid]}
                  accessibilityLabel="Time limit in seconds"
                  selectTextOnFocus
                />
                <Text style={[theme.typography.bodyMd, styles.secondsUnit]}>
                  seconds per question
                </Text>
              </View>
              <Text style={styles.hintText}>
                Between {TIME_LIMIT_MIN} and {TIME_LIMIT_MAX} seconds. The countdown
                starts once the sample has been played to the end.
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Rôle de l'hôte */}
      {showHostRole && (
        <View style={styles.card}>
          <Text style={[theme.typography.headingSm, styles.cardTitle]}>
            Your role
          </Text>
          <View style={styles.roleOptions}>
            {HOST_ROLE_OPTIONS.map((option) => {
              const selected = option.id === hostRole;
              return (
                <Pressable
                  key={option.id}
                  onPress={() => setHostRole(option.id)}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: selected }}
                  style={[styles.roleOption, selected && styles.roleOptionSelected]}
                >
                  <View style={[styles.radio, selected && styles.radioSelected]}>
                    {selected && <View style={styles.radioDot} />}
                  </View>
                  <View style={styles.roleTexts}>
                    <Text style={[theme.typography.bodyMd, styles.roleTitle]}>
                      {option.title}
                    </Text>
                    <Text style={styles.cardText}>{option.description}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Button
          title={confirmLabel}
          variant="solid"
          tone="green"
          size="lg"
          onPress={handleConfirm}
          disabled={busy || (showTimeLimit && timeLimitOn && !secondsValid)}
        />
      </View>

      {busy && (
        <ActivityIndicator style={styles.spinner} color={theme.colors.rouge[100]} />
      )}
      {!!error && <Text style={styles.errorText}>{error}</Text>}
    </ScreenContainer>
  );
}

export default GameSettingsScreen;

// Choix unique parmi quelques options, présentées côte à côte
function SegmentedControl({ options, value, onChange, label }) {
  return (
    <View style={styles.segmented} accessibilityRole="radiogroup" accessibilityLabel={label}>
      {options.map((option) => {
        const selected = option.id === value;
        return (
          <Pressable
            key={option.id}
            onPress={() => onChange(option.id)}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            style={[styles.segment, selected && styles.segmentSelected]}
          >
            <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>
              {option.title}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.rouge[500],
  },
  content: {
    paddingHorizontal: 24,
    paddingVertical: 24,
  },
  backButtonWrapper: {
    width: 120,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  title: {
    color: theme.colors.rouge[100],
    marginBottom: 24,
  },
  card: {
    backgroundColor: theme.colors.rouge[100],
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardTitle: {
    color: theme.colors.rouge[700],
  },
  cardText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[900],
  },
  segmented: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.rouge[300],
  },
  segmentSelected: {
    borderColor: theme.colors.rouge[700],
    backgroundColor: theme.colors.rouge[700],
  },
  segmentText: {
    ...theme.typography.bodyMd,
    color: theme.colors.rouge[700],
  },
  segmentTextSelected: {
    color: theme.colors.rouge[100],
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  switchTexts: {
    flex: 1,
  },
  secondsBlock: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: theme.colors.rouge[300],
  },
  secondsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  secondsInput: {
    width: 88,
    minWidth: 0,
    height: 52,
    borderRadius: 12,
    borderWidth: 3,
    borderColor: theme.colors.rouge[700],
    backgroundColor: '#FFFFFF',
    color: theme.colors.rouge[700],
    textAlign: 'center',
    ...theme.typography.headingSm,
  },
  inputInvalid: {
    borderColor: theme.colors.rouge[500],
    borderStyle: 'dashed',
  },
  secondsUnit: {
    color: theme.colors.rouge[700],
    flexShrink: 1,
  },
  hintText: {
    ...theme.typography.bodySmCondensed,
    color: theme.colors.rouge[900],
    marginTop: 8,
  },
  roleOptions: {
    gap: 8,
    marginTop: 8,
  },
  roleOption: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.colors.rouge[300],
    padding: 12,
  },
  roleOptionSelected: {
    borderColor: theme.colors.rouge[700],
    backgroundColor: theme.colors.rouge[200],
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: theme.colors.rouge[700],
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  radioSelected: {
    backgroundColor: theme.colors.rouge[100],
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: theme.colors.rouge[700],
  },
  roleTexts: {
    flex: 1,
  },
  roleTitle: {
    color: theme.colors.rouge[700],
  },
  footer: {
    marginTop: 8,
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
