// app/stage-end/[roundId].tsx

import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import StageEndScreen from '@/src/screens/StageEndScreen';
import { getRound } from '@/src/data/roundResultsStore';
import { useT } from '@/src/i18n';

export default function StageEndRoute() {
  const router = useRouter();
  const t = useT();
  const { roundId } = useLocalSearchParams<{ roundId?: string }>();
  const round = getRound(roundId ?? '');

  if (!round) {
    return <Text>{t('common.gameUnavailable')}</Text>;
  }

  return (
    <StageEndScreen
      stageId={round.stageId}
      onSeeAnswers={() => {
        router.replace({
          pathname: '/correction/[roundId]/[questionIndex]',
          params: { roundId: round.id, questionIndex: '0' },
        });
      }}
    />
  );
}
