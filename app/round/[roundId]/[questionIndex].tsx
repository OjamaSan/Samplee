// app/round/[roundId]/[questionIndex].tsx

import React from 'react';
import { Text } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import SampleQuestionScreen from '@/src/screens/SampleQuestionScreen';
import { getRound, saveQuestionResults } from '@/src/data/roundResultsStore';
import { isPerQuestionCorrection } from '@/src/config/gameConfig';
import { usePlayers } from '@/src/context/PlayersContext';
import { useT } from '@/src/i18n';
import { recordQuestionPlayed } from '@/src/lib/playHistory';
import { getRoundQuestions } from '@/src/lib/rounds';
import { getLocalStreaks } from '@/src/lib/streaks';

export default function RoundRoute() {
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

  // Manche inconnue : typiquement après un rechargement de la page
  // (la partie locale n'est gardée qu'en mémoire).
  if (!round || !questions.length) {
    return <Text>{t('common.gameUnavailable')}</Text>;
  }

  const index = Number(params.questionIndex ?? '0');
  if (Number.isNaN(index) || index < 0 || index >= questions.length) {
    return <Text>{t('common.unknownQuestion', { index: params.questionIndex })}</Text>;
  }

  const question = questions[index];
  const perQuestion = isPerQuestionCorrection();
  // Séries sur les questions déjà corrigées seulement
  const streaks = getLocalStreaks(
    roundId,
    perQuestion ? index : 0,
    players.map((p: any) => p.id)
  );

  const handleNext = (result: { questionId: string; answersByPlayer: any }) => {
    const isLast = index + 1 >= questions.length;

    saveQuestionResults(roundId, result.questionId, result.answersByPlayer);
    recordQuestionPlayed(
      question,
      result.answersByPlayer,
      players.map((p: any) => p.id)
    );

    if (perQuestion) {
      // correction de cette question tout de suite
      router.replace({
        pathname: '/correction/[roundId]/[questionIndex]',
        params: { roundId, questionIndex: String(index) },
      });
    } else if (!isLast) {
      // question suivante (replace : pas de retour vers une question déjà jouée)
      router.replace({
        pathname: '/round/[roundId]/[questionIndex]',
        params: { roundId, questionIndex: String(index + 1) },
      });
    } else {
      // dernière question → fin de stage
      router.replace({
        pathname: '/stage-end/[roundId]',
        params: { roundId },
      });
    }
  };

  return (
    <SampleQuestionScreen
      key={question.id}
      stageId={round.stageId}
      question={question}
      questionNumber={index + 1}
      questionCount={questions.length}
      streaks={streaks}
      nextLabel={t(perQuestion ? 'common.seeAnswer' : 'common.nextQuestion')}
      onNext={handleNext}
    />
  );
}
