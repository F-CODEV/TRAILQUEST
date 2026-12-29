import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import { emailLinkParamsSchema } from '@/core/navigation/deep-link';

import type { Outcome } from '../application/auth';
import { auth } from '../auth';

/**
 * What the link that opened this screen brought: nothing, a code that is being
 * checked, or the outcome of checking it.
 */
export function useEmailLink() {
  const params = emailLinkParamsSchema.safeParse(useLocalSearchParams());
  const code = params.data?.code;
  const flowId = params.data?.sb_flow_id;
  const [checked, setChecked] = useState<{ code: string; outcome: Outcome }>();

  useEffect(() => {
    if (code === undefined) return;
    void auth()
      .openEmailLink({ code, flowId })
      .then((outcome) => {
        setChecked({ code, outcome });
      });
  }, [code, flowId]);

  return {
    code,
    failed: params.data?.link === 'failed',
    outcome: checked !== undefined && checked.code === code ? checked.outcome : undefined,
  };
}
