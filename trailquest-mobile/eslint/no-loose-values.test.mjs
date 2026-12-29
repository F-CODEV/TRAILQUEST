// Run with `node --test`: it lints sample screens with the project's configuration.
import assert from 'node:assert/strict';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { ESLint } from 'eslint';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const eslint = new ESLint({ cwd: root });

/** Line 1 is the import and line 2 the signature. */
const FIRST_LINE = 3;

async function looseValueLines(body) {
  const code = [
    "import { Alert, Text, TextInput, View } from 'react-native';",
    'export default function Screen({ on }: { on: boolean }) {',
    ...body,
    '}',
  ].join('\n');
  const [result] = await eslint.lintText(code, {
    filePath: join(root, 'src/app/(app)/(tabs)/index.tsx'),
  });
  assert.ok(!result.messages.some((message) => message.fatal), 'the sample must parse');

  const lines = result.messages
    .filter((message) => message.ruleId === 'local/no-loose-values')
    .map((message) => message.line);
  return [...new Set(lines)].sort((a, b) => a - b);
}

test('rejects literal colors and visible text', async () => {
  const offending = [
    "  const hex = '#C93A14';",
    "  const rgb = 'rgba(0, 0, 0, 0.5)';",
    '  const template = `1px solid #ffffff`;',
    "  const named = { backgroundColor: 'red' };",
    "  const choice = { color: on ? 'white' : 'black' };",
    '  const a = <View style={{ borderColor: "blue" }} />;',
    '  const b = <TextInput placeholderTextColor="gray" />;',
    '  const c = <Text>Start running</Text>;',
    "  const d = <Text>{'Pause'}</Text>;",
    '  const e = <Text>{`Kilometer ${String(on)}`}</Text>;',
    "  const f = <Text>{on ? 'Yes' : null}</Text>;",
    "  const g = <Text>{on && 'Ready'}</Text>;",
    '  const h = <TextInput placeholder="Email" />;',
    "  const i = <View accessibilityLabel={on ? 'Close' : undefined} />;",
    "  const j = { title: 'Profile' };",
    "  Alert.alert('Careful');",
    '  const k = <Text>{on ? `Lap ${String(on)}` : null}</Text>;',
    '  const l = <Text>{on && `Lap ${String(on)}`}</Text>;',
    '  const m = <View accessibilityLabel={on ? `Close ${String(on)}` : undefined} />;',
    "  const n = <Text>{on ? 'Yes' : on === false ? 'No' : null}</Text>;",
    "  const o = <Text>{'Lap ' + String(on) + ' of ' + String(on)}</Text>;",
    '  const p = { title: `Lap ${String(on)}` };',
    '  Alert.alert(`Lap ${String(on)}`);',
    "  const q = { boxShadow: '0 4px 12px rgba(0, 0, 0, 0.25)' };",
    "  const r = { boxShadow: '0 0 4px #000' };",
    "  Alert.alert(String(on), '', [{ text: 'Stop' }]);",
    "  Alert.alert(String(on), '', [{ text: on ? 'Stop' : 'Continue' }]);",
    "  Alert.alert(String(on), '', [{ text: `Discard ${String(on)} laps` }]);",
    "  const s = <View accessibilityValue={{ text: 'Halfway' }} />;",
    "  const u = { headerBackTitle: 'Back' };",
    "  ToastAndroid.show('Saved', 1);",
    "  const v = <Text>{`${String(on)} ${on ? 'lap' : 'laps'}`}</Text>;",
    "  const w = <View accessibilityLabel={`${String(on)} ${on ? 'on' : 'off'}`} />;",
    "  const x = <Text>{'Lap ' + String(on) + '/' + String(on) + '/' + String(on)}</Text>;",
    "  const y = <Text>{on ? (on ? (on ? (on ? (on ? 'Deep' : 1) : 2) : 3) : 4) : 5}</Text>;",
    '  const z = <Text children="Hello" />;',
    "  const aa = { 'aria-label': 'Close' };",
    "  const bb = <Text>{'Stop' as const}</Text>;",
    '  const cc = { color: `red` };',
  ];

  assert.deepEqual(
    await looseValueLines(offending),
    offending.map((_, index) => index + FIRST_LINE),
  );
});

test('accepts tokens, translations and values that nobody reads', async () => {
  const allowed = [
    '  const t = { pause: String(on) };',
    "  const clear = { backgroundColor: 'transparent' };",
    "  const layout = { flexDirection: 'row' as const };",
    '  const a = <Text testID="home-title">{t.pause}</Text>;',
    '  const b = <View accessibilityRole="radio" accessibilityLabel={t.pause} />;',
    "  const c = <Text>{on ? t.pause : ' · '}</Text>;",
    "  const d = <View>{t.pause === 'x' && <Text>{t.pause}</Text>}</View>;",
    '  const e = <Text>{on ? `${t.pause} · ${t.pause}` : null}</Text>;',
    "  const f = { href: '/routes#add', tag: 'issue#123' };",
    "  Alert.alert(t.pause, '', [{ text: t.pause, style: 'cancel' }]);",
    "  Alert.prompt(t.pause, t.pause, undefined, 'plain-text');",
    '  const g = <Text>{on === false ? t.pause : `${t.pause}: ${String(on)}`}</Text>;',
    "  const h = { borderColor: `${t.pause}dd`, flexDirection: on ? 'row' : 'column' };",
  ];

  assert.deepEqual(await looseValueLines(allowed), []);
});
