import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/i18n/use-i18n';
import { themePreferenceSchema } from '@/theme/preference';
import { borderWidth, radius, spacing, touchTarget } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';
import { textStyles } from '@/theme/typography';

/** Follow the system, or always light or dark. */
export function ThemePicker() {
  const { t } = useI18n();
  const { colors, preference, setPreference } = useTheme();

  return (
    <View accessibilityRole="radiogroup" style={styles.group}>
      <Text style={[textStyles.label, { color: colors.muted }]}>{t.theme.title}</Text>
      <View style={styles.options}>
        {themePreferenceSchema.options.map((option) => {
          const checked = option === preference;
          return (
            <Pressable
              accessibilityRole="radio"
              accessibilityState={{ checked }}
              key={option}
              onPress={() => {
                setPreference(option);
              }}
              style={[
                styles.option,
                { borderColor: checked ? colors.primary : colors.line },
                checked && { backgroundColor: colors.primary },
              ]}
              testID={`theme-option-${option}`}
            >
              <Text
                style={[
                  textStyles.button,
                  { color: checked ? colors.onPrimary : colors.ink },
                ]}
              >
                {t.theme[option]}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { alignItems: 'center', gap: spacing.sm },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  option: {
    minHeight: touchTarget.min,
    minWidth: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
    borderWidth: borderWidth.thin,
    borderRadius: radius.button,
  },
});
