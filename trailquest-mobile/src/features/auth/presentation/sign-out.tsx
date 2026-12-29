import { useState } from 'react';

import { Button } from '@/components/atoms/button';
import { Notice } from '@/components/molecules/notice';
import { countUnsyncedActivities } from '@/features/activity/application/unsynced-activities';
import { useI18n } from '@/i18n/use-i18n';

import type { Outcome } from '../application/auth';
import { auth } from '../auth';
import { useAuthAction } from './use-auth-action';

const leave = (): Promise<Outcome> =>
  auth()
    .signOut()
    .then(
      (): Outcome => ({ ok: true }),
      (): Outcome => ({ ok: false, failure: 'unexpected' }),
    );

/** Signing out keeps the runs on the phone, and says so when some are not sent. */
export function SignOut() {
  const { t } = useI18n();
  const { pending, failure, run } = useAuthAction();
  const [warning, setWarning] = useState(false);

  const press = () => {
    void run(async () => {
      // Not knowing is treated as having some.
      const unsynced = await countUnsyncedActivities().catch(() => 1);
      if (unsynced === 0) return leave();
      setWarning(true);
      return { ok: true };
    });
  };

  return (
    <>
      {failure !== undefined && <Notice message={t.auth.failures[failure]} tone="lost" />}
      {warning ? (
        <>
          <Notice
            message={t.auth.signOut.unsyncedMessage}
            testID="sign-out-warning"
            title={t.auth.signOut.unsyncedTitle}
            tone="weak"
          />
          <Button
            label={t.auth.signOut.anyway}
            loading={pending}
            onPress={() => {
              void run(leave);
            }}
            testID="sign-out-anyway"
            variant="destructive"
          />
          <Button
            label={t.auth.signOut.cancel}
            onPress={() => {
              setWarning(false);
            }}
            testID="sign-out-cancel"
            variant="secondary"
          />
        </>
      ) : (
        <Button
          label={t.auth.signOut.action}
          loading={pending}
          onPress={press}
          testID="profile-sign-out"
          variant="secondary"
        />
      )}
    </>
  );
}
