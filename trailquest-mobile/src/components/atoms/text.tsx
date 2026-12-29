import {
  Text as NativeText,
  useWindowDimensions,
  type TextProps as NativeTextProps,
} from 'react-native';

import type { ColorToken } from '@/theme/colors';
import { useTheme } from '@/theme/theme-provider';
import { metricHeroMinimumSize, textStyles, type TextVariant } from '@/theme/typography';

export interface TextProps extends NativeTextProps {
  readonly variant?: TextVariant;
  /** Color token of the text. */
  readonly tone?: ColorToken;
}

/**
 * Every text of the app. It grows with the text size of the device and wraps, except
 * the hero figure: split in two lines it cannot be read, so it shrinks to fit.
 */
export function Text({ variant = 'body', tone = 'ink', style, ...props }: TextProps) {
  const { colors } = useTheme();
  const { fontScale } = useWindowDimensions();
  const base = textStyles[variant];

  const fit: NativeTextProps =
    variant === 'metricHero' && base.fontSize !== undefined
      ? {
          adjustsFontSizeToFit: true,
          numberOfLines: 1,
          // Relative to the enlarged size, so that the floor is the same on screen.
          minimumFontScale: Math.min(
            1,
            metricHeroMinimumSize / (base.fontSize * fontScale),
          ),
        }
      : {};

  return (
    <NativeText {...fit} {...props} style={[base, { color: colors[tone] }, style]} />
  );
}
