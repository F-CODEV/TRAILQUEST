import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { useWindowDimensions, View } from 'react-native';

import type { ColorToken } from '@/theme/colors';
import { iconSize } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

type PlatformSymbol = Extract<SymbolViewProps['name'], object>;

/** The icons of the app. Add here the ones a screen needs. */
export const iconNames = [
  'chevron',
  'empty',
  'error',
  'info',
  'offline',
  'online',
  'success',
  'warning',
] as const;

export type IconName = (typeof iconNames)[number];

/** SF Symbols on iOS, Material Symbols on Android. */
const symbols: Readonly<Record<IconName, PlatformSymbol>> = {
  chevron: { ios: 'chevron.right', android: 'chevron_right' },
  empty: { ios: 'tray', android: 'inbox' },
  error: { ios: 'xmark.octagon', android: 'error' },
  info: { ios: 'info.circle', android: 'info' },
  offline: { ios: 'wifi.slash', android: 'wifi_off' },
  online: { ios: 'wifi', android: 'wifi' },
  success: { ios: 'checkmark.circle', android: 'check_circle' },
  warning: { ios: 'exclamationmark.triangle', android: 'warning' },
};

export interface IconProps {
  readonly name: IconName;
  /** What a screen reader says. Without it the icon is decoration and is skipped. */
  readonly label?: string | undefined;
  readonly tone?: ColorToken;
  readonly size?: keyof typeof iconSize;
  readonly testID?: string | undefined;
}

export function Icon({ name, label, tone = 'ink', size = 'md', testID }: IconProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const points = iconSize[size];
  // Android draws the symbol as text, which the system enlarges: the box follows.
  const box = { width: points * fontScale, height: points * fontScale };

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
        size={points}
        style={box}
        tintColor={colors[tone]}
      />
    </View>
  );
}
