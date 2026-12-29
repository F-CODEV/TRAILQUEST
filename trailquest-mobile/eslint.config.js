const { defineConfig, globalIgnores } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');
const prettierConfig = require('eslint-config-prettier/flat');
const tseslint = require('typescript-eslint');

const local = require('./eslint/no-loose-values');

/** Rejects imports, with the reason shown to whoever writes the code. */
const forbidImports = (group, message) => ({
  'no-restricted-imports': ['error', { patterns: [{ group, message }] }],
});

module.exports = defineConfig([
  globalIgnores(['node_modules', '.expo', 'android', 'ios', 'dist', 'coverage']),
  // Written by `pnpm contract:generate`.
  globalIgnores(['src/core/network/api.generated.ts']),
  expoConfig,
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.strictTypeChecked, tseslint.configs.stylisticTypeChecked],
    languageOptions: { parserOptions: { projectService: true } },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
      '@typescript-eslint/restrict-template-expressions': [
        'error',
        { allowNumber: true },
      ],
      'no-console': 'error',
    },
  },
  {
    // PRD 4.2: business rules run in plain TypeScript, without a device.
    files: ['src/features/*/domain/**/*.ts'],
    rules: forbidImports(
      [
        'react',
        'react-native',
        'react-native-*',
        'expo',
        'expo-*',
        '@expo/*',
        '@rnmapbox/*',
        'axios',
        'drizzle-orm',
        'drizzle-orm/*',
        '@supabase/*',
        '**/infrastructure/**',
        '**/presentation/**',
        '**/application/**',
      ],
      'The domain layer cannot depend on frameworks or outer layers.',
    ),
  },
  {
    files: ['src/components/atoms/**/*.{ts,tsx}'],
    rules: forbidImports(
      ['**/molecules/**', '**/organisms/**', '**/templates/**', '**/features/**'],
      'Atomic design: an atom cannot use larger components or features.',
    ),
  },
  {
    files: ['src/components/molecules/**/*.{ts,tsx}'],
    rules: forbidImports(
      ['**/organisms/**', '**/templates/**', '**/features/**'],
      'Atomic design: a molecule can only use atoms.',
    ),
  },
  {
    files: ['src/components/organisms/**/*.{ts,tsx}'],
    rules: forbidImports(
      ['**/templates/**', '**/features/**'],
      'Atomic design: shared organisms use atoms and molecules, never features.',
    ),
  },
  {
    files: ['src/components/templates/**/*.{ts,tsx}'],
    rules: forbidImports(
      ['**/features/**'],
      'Atomic design: a template arranges components and knows no feature.',
    ),
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/theme/colors.ts', 'src/i18n/**', '**/*.test.{ts,tsx}'],
    plugins: { local },
    rules: { 'local/no-loose-values': 'error' },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    rules: { '@typescript-eslint/unbound-method': 'off' },
  },
  prettierConfig,
]);
