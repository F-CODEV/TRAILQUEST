import { useLocalSearchParams } from 'expo-router';

import { entityParamsSchema } from '@/core/navigation/deep-link';
import { ChallengeScreen } from '@/features/challenges/presentation/challenge-screen';
import { NotFoundScreen } from '@/features/system/presentation/not-found-screen';

export default function ChallengeRoute() {
  const params = entityParamsSchema.safeParse(useLocalSearchParams());

  return params.success ? <ChallengeScreen /> : <NotFoundScreen />;
}
