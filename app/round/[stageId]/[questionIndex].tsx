// app/round/[stageId]/[questionIndex].tsx

import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SampleQuestionScreen from '@/src/screens/SampleQuestionScreen';
import { QUESTIONS_BY_STAGE } from '@/src/data/questions';
import { saveQuestionResults } from '@/src/data/roundResultsStore';
import { isPerQuestionCorrection } from '@/src/config/gameConfig';

type StageId = keyof typeof QUESTIONS_BY_STAGE;

export default function RoundRoute() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    stageId?: string;
    questionIndex?: string;
  }>();

  const rawStageId = params.stageId;
  const rawQuestionIndex = params.questionIndex ?? '0';

  if (!rawStageId) {
    return <Text>Missing stageId</Text>;
  }

  const stageId = rawStageId as StageId;
  const questions = QUESTIONS_BY_STAGE[stageId];

  if (!questions) {
    return <Text>Unknown stage: {rawStageId}</Text>;
  }

  const index = Number(rawQuestionIndex);

  if (Number.isNaN(index) || index < 0 || index >= questions.length) {
    return (
      <Text>
        Unknown question index: {rawQuestionIndex} for stage {rawStageId}
      </Text>
    );
  }

  const question = questions[index];
  const perQuestion = isPerQuestionCorrection();

  const handleNext = (result: {
    questionId: string;
    answersByPlayer: any;
  }) => {
    const isLast = index + 1 >= questions.length;

    // On enregistre les réponses de cette question
    saveQuestionResults(rawStageId, result.questionId, index, result.answersByPlayer);

    if (perQuestion) {
      // correction de cette question tout de suite
      router.replace({
        pathname: '/correction/[stageId]/[questionIndex]',
        params: { stageId: rawStageId, questionIndex: String(index) },
      });
    } else if (!isLast) {
      // question suivante (replace : pas de retour vers une question déjà jouée)
      router.replace({
        pathname: '/round/[stageId]/[questionIndex]',
        params: {
          stageId: rawStageId,
          questionIndex: String(index + 1),
        },
      });
    } else {
      // dernière question → fin de stage
      router.replace({
        pathname: '/stage-end/[stageId]',
        params: { stageId: rawStageId },
      });
    }
  };

  return (
    <SampleQuestionScreen
      key={question.id}
      question={question}
      nextLabel={perQuestion ? 'See answer' : 'Next question'}
      onNext={handleNext}
    />
  );
}
