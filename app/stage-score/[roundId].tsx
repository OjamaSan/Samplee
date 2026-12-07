// app/stage-score/[roundId].tsx

import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import StageScoreScreen from '@/src/screens/StageScoreScreen';
import { getRound, startRound } from '@/src/data/roundResultsStore';
import { usePlayers } from '@/src/context/PlayersContext';
import { normalizeSettings } from '@/src/config/gameConfig';
import { createRound } from '@/src/lib/rounds';
import { useT } from '@/src/i18n';

const StageScoreScreenAny = StageScoreScreen as any;

export default function StageScoreRoute() {
  const router = useRouter();
  const t = useT();
  const { settings } = usePlayers() as any;
  const { roundId } = useLocalSearchParams<{ roundId?: string }>();
  const round = getRound(roundId ?? '');

  if (!round) {
    return <Text>{t('common.gameUnavailable')}</Text>;
  }

  return (
    <StageScoreScreenAny
      stageId={round.stageId}
      roundId={round.id}
      stageLength={normalizeSettings(settings).stageLength}
      onReplay={() => {
        // Même stage, même difficulté : nouvelle manche, qui tire d'abord
        // les morceaux pas encore joués (voir drawQuestions)
        const next = createRound(round.stageId, settings, round.difficulty);
        if (!next) return;
        startRound(next);
        router.replace({
          pathname: '/round/[roundId]/[questionIndex]',
          params: { roundId: next.id, questionIndex: '0' },
        });
      }}
      onNextStage={() => {
        // Retour à la sélection de stage (déjà présente dans la pile)
        router.dismissTo('/stage-select');
      }}
      onEndGame={() => {
        router.replace('/game-end');
      }}
    />
  );
}
