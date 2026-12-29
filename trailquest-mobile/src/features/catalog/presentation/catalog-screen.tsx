import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Badge } from '@/components/atoms/badge';
import { Button } from '@/components/atoms/button';
import { Container } from '@/components/atoms/container';
import { Divider } from '@/components/atoms/divider';
import { Icon, iconNames } from '@/components/atoms/icon';
import { Spinner } from '@/components/atoms/spinner';
import { Text } from '@/components/atoms/text';
import { ConnectionStatus } from '@/components/molecules/connection-status';
import { EmptyState } from '@/components/molecules/empty-state';
import { FormField } from '@/components/molecules/form-field';
import { ListItem } from '@/components/molecules/list-item';
import { MetricTile } from '@/components/molecules/metric-tile';
import { Notice } from '@/components/molecules/notice';
import { formatDistance, formatPace } from '@/core/format/format';
import { ThemePicker } from '@/features/settings/presentation/theme-picker';
import { useI18n } from '@/i18n/use-i18n';
import { screenMargin, spacing } from '@/theme/layout';
import { useTheme } from '@/theme/theme-provider';
import type { TextVariant } from '@/theme/typography';

const variants: readonly TextVariant[] = [
  'metric',
  'title',
  'heading',
  'body',
  'label',
  'button',
];

function Section({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" variant="heading">
        {title}
      </Text>
      {children}
    </View>
  );
}

/**
 * Every atom and molecule in its states, to check them on a device in both themes,
 * with large text and with a screen reader. Development builds only.
 */
export function CatalogScreen() {
  const { t, locale, units } = useI18n();
  const { colors } = useTheme();
  const [presses, setPresses] = useState(0);
  const { sections, sample } = t.catalog;

  const press = () => {
    setPresses((count) => count + 1);
  };
  const distance = formatDistance(5240, { locale, units });
  const pace = formatPace(330, { units });
  const noPace = formatPace(null, { units });

  return (
    <SafeAreaView
      edges={['bottom', 'left', 'right']}
      style={[styles.screen, { backgroundColor: colors.ground }]}
      testID="catalog-screen"
    >
      <ScrollView
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <ThemePicker />

        <Section title={sections.text}>
          {variants.map((variant) => (
            <Text key={variant} variant={variant}>
              {sample.sentence}
            </Text>
          ))}
          <Text tone="muted">{sample.sentence}</Text>
        </Section>

        <Section title={sections.icons}>
          <View style={styles.row}>
            {iconNames.map((name) => (
              <Icon key={name} label={name} name={name} />
            ))}
          </View>
        </Section>

        <Section title={sections.buttons}>
          {/* Shows that presses arrive, and that blocked buttons ignore them. */}
          <Text testID="catalog-presses" tone="muted" variant="label">
            {presses}
          </Text>
          <Button label={sample.primary} onPress={press} />
          <Button label={sample.accent} onPress={press} variant="accent" />
          <Button label={sample.secondary} onPress={press} variant="secondary" />
          <Button
            icon="error"
            label={sample.destructive}
            onPress={press}
            variant="destructive"
          />
          <Button label={sample.loading} loading onPress={press} />
          <Button disabled label={sample.disabled} onPress={press} />
        </Section>

        <Section title={sections.fields}>
          <FormField
            autoCapitalize="none"
            keyboardType="email-address"
            label={sample.email}
            placeholder={sample.emailPlaceholder}
          />
          <FormField error={sample.emailError} label={sample.email} />
          <FormField disabled label={sample.email} />
        </Section>

        <Section title={sections.badges}>
          <View style={styles.row}>
            <Badge label={sample.draft} />
            <Badge icon="success" label={sample.verified} tone="good" />
            <Badge icon="info" label={sample.pending} tone="info" />
            <Badge icon="warning" label={sample.weakSignal} tone="weak" />
            <Badge icon="error" label={sample.noSignal} tone="lost" />
          </View>
        </Section>

        <Section title={sections.divider}>
          <Divider />
        </Section>

        <Section title={sections.spinner}>
          <Spinner label={sample.loadingRoutes} />
        </Section>

        <Section title={sections.container}>
          <Container>
            <Text>{sample.card}</Text>
          </Container>
          <Container variant="panel">
            <Text>{sample.panel}</Text>
          </Container>
        </Section>

        <Section title={sections.metrics}>
          <MetricTile
            label={sample.distance}
            size="hero"
            value={`${distance.value} ${distance.unit}`}
          />
          <MetricTile label={sample.pace} value={`${pace.value} ${pace.unit}`} />
          <MetricTile
            label={sample.pace}
            spokenValue={sample.noData}
            value={noPace.value}
          />
        </Section>

        <Section title={sections.list}>
          <ListItem
            icon="success"
            onPress={press}
            subtitle={sample.routeDetail}
            title={sample.routeName}
            trailing={`${distance.value} ${distance.unit}`}
          />
          <Divider />
          <ListItem disabled onPress={press} title={sample.routeName} />
          <Divider />
          <ListItem title={sample.routeName} trailing={sample.synced} />
          <Divider />
          <ListItem
            icon="info"
            onPress={press}
            title={sample.routeName}
            trailing={sample.pending}
          />
        </Section>

        <Section title={sections.notices}>
          <Notice message={sample.savedMessage} title={sample.savedTitle} tone="info" />
          <Notice message={sample.doneMessage} tone="good" />
          <Notice message={sample.weakMessage} title={sample.weakSignal} tone="weak" />
          <Notice
            action={{ label: sample.retry, onPress: press }}
            message={sample.lostMessage}
            tone="lost"
          />
        </Section>

        <Section title={sections.empty}>
          <EmptyState
            action={{ label: sample.accent, onPress: press }}
            message={sample.emptyMessage}
            title={sample.emptyTitle}
          />
        </Section>

        <Section title={sections.connection}>
          <ConnectionStatus online />
          <ConnectionStatus online={false} />
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { gap: spacing.xxxl, padding: screenMargin },
  section: { gap: spacing.md },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
});
