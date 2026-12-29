import { Stack } from 'expo-router';

/** Screens that cover the tabs, such as a run in progress, go beside `(tabs)`. */
export default function AppLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
