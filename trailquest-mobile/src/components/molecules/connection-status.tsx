import { View } from 'react-native';

import { useI18n } from '@/i18n/use-i18n';

import { Badge } from '../atoms/badge';
import { useAnnouncement } from '../use-announcement';

export interface ConnectionStatusProps {
  readonly online: boolean;
  readonly testID?: string | undefined;
}

/** Told by icon, text and color. */
export function ConnectionStatus({ online, testID }: ConnectionStatusProps) {
  const { t } = useI18n();
  const label = online ? t.connection.online : t.connection.offline;
  useAnnouncement(label);

  return (
    <View accessibilityLiveRegion="polite">
      <Badge
        icon={online ? 'online' : 'offline'}
        label={label}
        testID={testID}
        tone={online ? 'good' : 'weak'}
      />
    </View>
  );
}
