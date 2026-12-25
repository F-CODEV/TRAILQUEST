import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
        // Smoke test for the automation cycle (H0-07).
  return (
    <SafeAreaView style={styles.screen} testID="home-screen">
      <Text accessibilityRole="header" style={styles.title}>
        TrailQuest
      </Text>
      <Text>Run. Explore. Compete. Earn.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { fontSize: 32, fontWeight: '700' },
});
