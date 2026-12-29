import { View } from 'react-native';

import { borderWidth } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';

/** A line between things. Decoration: screen readers skip it. */
export function Divider({ testID }: { readonly testID?: string | undefined }) {
  const { colors } = useTheme();

  return (
    <View
      aria-hidden
      style={{
        alignSelf: 'stretch',
        height: borderWidth.thin,
        backgroundColor: colors.line,
      }}
      testID={testID}
    />
  );
}
