// app/correction/[roundId]/[questionIndex].tsx

import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import CorrectionQuestionScreen from '@/src/screens/CorrectionQuestionScreen';
import { getQuestionResults, getRound } from '@/src/data/roundResultsStore';
import { isPerQuestionCorrection } from '@/src/config/gameConfig';
import { getRoundQuestions } from '@/src/lib/rounds';
import { getLocalStreaks } from '@/src/lib/streaks';
import { usePlayers } from '@/src/context/PlayersContext';
import { useT } from '@/src/i18n';

export default function CorrectionRoute() {
  const router = useRouter();
  const { players } = usePlayers() as any;
  const t = useT();
  const params = useLocalSearchParams<{
    roundId?: string;
    questionIndex?: string;
  }>();

  const roundId = params.roundId ?? '';
  const round = getRound(roundId);
  const questions = getRoundQuestions(round);

  if (!round || !questions.length) {
    return <Text>{t('common.gameUnavailable')}</Text>;
  }

  const index = Number(params.questionIndex ?? '0');
  if (Number.isNaN(index) || index < 0 || index >= questions.length) {
    return <Text>{t('common.unknownCorrection', { index: params.questionIndex })}</Text>;
  }

  const question = questions[index];
  const answersByPlayer = getQuestionResults(roundId, question.id);

  if (!answersByPlayer) {
    return <Text>{t('common.noAnswersFound')}</Text>;
  }

  const isLast = index + 1 >= questions.length;
  const streaksBefore = getLocalStreaks(
    roundId,
    index,
    players.map((p: any) => p.id)
  );

  const handleNext = () => {
    if (!isLast) {
      router.replace({
        // correction par question : on retourne jouer la question suivante
        pathname: isPerQuestionCorrection()
          ? '/round/[roundId]/[questionIndex]'
          : '/correction/[roundId]/[questionIndex]',
        params: { roundId, questionIndex: String(index + 1) },
      });
    } else {
      // dernière correction → écran des scores du stage
      router.replace({
        pathname: '/stage-score/[roundId]',
        params: { roundId },
      });
    }
  };

  return (
    <CorrectionQuestionScreen
      key={question.id}
      stageId={round.stageId}
      question={question}
      answersByPlayer={answersByPlayer}
      streaksBefore={streaksBefore}
      nextLabel={t(isLast ? 'common.seeScores' : 'common.nextQuestion')}
      onNext={handleNext}
    />
  );
}
