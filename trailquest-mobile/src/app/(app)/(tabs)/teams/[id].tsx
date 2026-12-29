import { useLocalSearchParams } from 'expo-router';

import { entityParamsSchema } from '@/core/navigation/deep-link';
import { TeamScreen } from '@/features/teams/presentation/team-screen';
import { NotFoundScreen } from '@/features/system/presentation/not-found-screen';

export default function TeamRoute() {
  const params = entityParamsSchema.safeParse(useLocalSearchParams());

  return params.success ? <TeamScreen /> : <NotFoundScreen />;
}
