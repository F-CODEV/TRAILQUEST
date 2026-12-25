#!/usr/bin/env node
/**
 * Builds the Android app with its JavaScript inside and runs the Maestro flows.
 *   node scripts/e2e.mjs build   Generates android/ and builds the APK
 *   node scripts/e2e.mjs run     Installs it on the connected device and tests it
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { arch } from 'node:os';

const APK = 'android/app/build/outputs/apk/release/app-release.apk';
const RESULTS = 'e2e-results';

const run = (command, args, cwd = '.') => {
  console.log(`> ${command} ${args.join(' ')}`);
  execFileSync(command, args, { cwd, stdio: 'inherit' });
};

switch (process.argv[2]) {
  case 'build': {
    // Only the architecture of the emulator: the build takes a quarter of the time.
    const abi = arch() === 'arm64' ? 'arm64-v8a' : 'x86_64';
    run('pnpm', ['exec', 'expo', 'prebuild', '--platform', 'android', '--no-install']);
    run(
      './gradlew',
      [':app:assembleRelease', `-PreactNativeArchitectures=${abi}`, '--console=plain'],
      'android',
    );
    break;
  }
  case 'run':
    mkdirSync(RESULTS, { recursive: true });
    run('adb', ['install', '-r', APK]);
    run('maestro', [
      'test',
      '--format=junit',
      `--output=${RESULTS}/report.xml`,
      `--test-output-dir=${RESULTS}`,
      '.maestro',
    ]);
    break;
  default:
    console.error('Usage: e2e.mjs build | run');
    process.exit(1);
}
