// app/stage-score/[roundId].tsx

import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import StageScoreScreen from '@/src/screens/StageScoreScreen';
import { getRound } from '@/src/data/roundResultsStore';

const StageScoreScreenAny = StageScoreScreen as any;

export default function StageScoreRoute() {
  const router = useRouter();
  const { roundId } = useLocalSearchParams<{ roundId?: string }>();
  const round = getRound(roundId ?? '');

  if (!round) {
    return <Text>This game is no longer available.</Text>;
  }

  return (
    <StageScoreScreenAny
      stageId={round.stageId}
      roundId={round.id}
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
