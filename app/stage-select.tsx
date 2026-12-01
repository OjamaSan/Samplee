// app/stage-select.tsx

import { router } from 'expo-router';
import StageSelectScreen from '@/src/screens/StageSelectScreen';
import { usePlayers } from '@/src/context/PlayersContext';
import { getLastDifficulty, startRound } from '@/src/data/roundResultsStore';
import { createRound } from '@/src/lib/rounds';

// on cast le composant JS en any pour ne plus avoir de problème de props
const StageSelectScreenAny = StageSelectScreen as any;

export default function StageSelectRoute() {
  const { settings } = usePlayers() as any;

  return (
    <StageSelectScreenAny
      stageLength={settings.stageLength}
      initialDifficulty={getLastDifficulty()}
      onBack={() => {
        if (router.canGoBack()) router.back();
        else router.replace('/game-type');
      }}
      onPlay={(stage: any, difficulty: string) => {
        // Nouvelle manche : questions tirées au hasard dans le stage,
        // selon la difficulté choisie pour lui
        const round = createRound(stage.id, settings, difficulty);
        if (!round) return;
        startRound(round);

        router.push({
          pathname: '/round/[roundId]/[questionIndex]',
          params: { roundId: round.id, questionIndex: '0' },
        });
      }}
    />
  );
}
