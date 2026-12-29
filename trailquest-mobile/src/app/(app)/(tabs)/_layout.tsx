import { Tabs } from 'expo-router';

import { Icon, type IconName } from '@/components/atoms/icon';
import { useI18n } from '@/i18n/use-i18n';
import { useTheme } from '@/theme/theme-provider';
import { textStyles } from '@/theme/typography';

/** The bar has a fixed height, so its icons do not grow with the text. */
const tabIcon = (name: IconName) =>
  function TabIcon({ focused }: { readonly focused: boolean }) {
    return <Icon fixed name={name} tone={focused ? 'accent' : 'muted'} />;
  };

export default function TabsLayout() {
  const { t } = useI18n();
  const { colors } = useTheme();
  const { fontFamily, fontWeight } = textStyles.label;

  return (
    <Tabs
      // Android back: from a section to Explore, and from Explore out of the app.
      backBehavior="firstRoute"
      screenOptions={{
        headerShown: false,
        tabBarInactiveTintColor: colors.muted,
        tabBarLabelStyle: { fontFamily, fontWeight },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t.sections.explore,
          tabBarIcon: tabIcon('explore'),
          tabBarButtonTestID: 'tab-explore',
        }}
      />
      <Tabs.Screen
        name="activity"
        options={{
          title: t.sections.activity,
          tabBarIcon: tabIcon('activity'),
          tabBarButtonTestID: 'tab-activity',
        }}
      />
      <Tabs.Screen
        name="challenges"
        options={{
          title: t.sections.challenges,
          tabBarIcon: tabIcon('challenges'),
          tabBarButtonTestID: 'tab-challenges',
        }}
      />
      <Tabs.Screen
        name="teams"
        options={{
          title: t.sections.teams,
          tabBarIcon: tabIcon('teams'),
          tabBarButtonTestID: 'tab-teams',
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: t.sections.profile,
          tabBarIcon: tabIcon('profile'),
          tabBarButtonTestID: 'tab-profile',
        }}
      />
    </Tabs>
  );
}
