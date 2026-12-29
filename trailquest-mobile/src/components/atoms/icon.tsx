import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, useWindowDimensions, View } from 'react-native';

import type { ColorToken } from '@/theme/colors';
import { iconSize } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

type PlatformSymbol = Extract<SymbolViewProps['name'], object>;

/** The icons of the app. Add here the ones a screen needs. */
export const iconNames = [
  'activity',
  'challenges',
  'chevron',
  'empty',
  'error',
  'explore',
  'info',
  'offline',
  'online',
  'profile',
  'success',
  'teams',
  'warning',
] as const;

export type IconName = (typeof iconNames)[number];

/** SF Symbols on iOS, Material Symbols on Android. */
const symbols: Readonly<Record<IconName, PlatformSymbol>> = {
  activity: { ios: 'figure.run', android: 'directions_run' },
  challenges: { ios: 'trophy', android: 'trophy' },
  chevron: { ios: 'chevron.right', android: 'chevron_right' },
  empty: { ios: 'tray', android: 'inbox' },
  error: { ios: 'xmark.octagon', android: 'error' },
  explore: { ios: 'map', android: 'map' },
  info: { ios: 'info.circle', android: 'info' },
  offline: { ios: 'wifi.slash', android: 'wifi_off' },
  online: { ios: 'wifi', android: 'wifi' },
  profile: { ios: 'person.crop.circle', android: 'account_circle' },
  success: { ios: 'checkmark.circle', android: 'check_circle' },
  teams: { ios: 'person.3', android: 'groups' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning' },
};

export interface IconProps {
  readonly name: IconName;
  /** What a screen reader says. Without it the icon is decoration and is skipped. */
  readonly label?: string | undefined;
  readonly tone?: ColorToken;
  readonly size?: keyof typeof iconSize;
  /** Keeps its size with large text. Only where the space cannot grow. */
  readonly fixed?: boolean;
  readonly testID?: string | undefined;
}

export function Icon({
  name,
  label,
  tone = 'ink',
  size = 'md',
  fixed = false,
  testID,
}: IconProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const points = iconSize[size];
  // Android draws the symbol as text, which the system enlarges: the box follows,
  // or the symbol is asked smaller so that it ends up at its size.
  const scale = fixed ? 1 : fontScale;
  const drawn = fixed && Platform.OS === 'android' ? points / fontScale : points;
  const box = { width: points * scale, height: points * scale };

  return (
    <View
      {...(label === undefined
        ? { 'aria-hidden': true }
        : { accessible: true, accessibilityRole: 'image', accessibilityLabel: label })}
      style={box}
      testID={testID}
    >
      <SymbolView
        name={symbols[name]}
        size={drawn}
        style={box}
        tintColor={colors[tone]}
      />
    </View>
  );
}
