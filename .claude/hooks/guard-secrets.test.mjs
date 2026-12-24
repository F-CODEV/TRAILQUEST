// Run with: node --test .claude/hooks/guard-secrets.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { findViolation } from './guard-secrets.mjs';

const blocked = [
  ['Read', { file_path: '/repo/trailquest-backend/.env' }],
  ['Read', { file_path: '/repo/trailquest-mobile/.env.local' }],
  ['Edit', { file_path: '/repo/.env.production' }],
  ['Read', { file_path: '/repo/keys/AuthKey_ABC123.p8' }],
  ['Read', { file_path: '/repo/trailquest-mobile/google-services.json' }],
  ['Grep', { pattern: 'KEY', path: '/repo/.env' }],
  ['Glob', { pattern: '**/.env' }],
  ['Bash', { command: 'cat .env' }],
  ['Bash', { command: 'cat trailquest-backend/.env | head' }],
  ['Bash', { command: 'source ./.env && node dist/main' }],
  ['Bash', { command: 'grep KEY .env*' }],
  ['Bash', { command: 'node --env-file=.env dist/main.js' }],
  ['Bash', { command: 'cp .env.example .env' }],
  ['Bash', { command: 'base64 < release.keystore' }],
  ['Bash', { command: 'cat ~/.config/gh/hosts.yml' }],
  ['Bash', { command: 'gh auth token' }],
  ['Bash', { command: 'gh auth status --show-token' }],
  ['Bash', { command: 'printenv' }],
  ['Bash', { command: 'cd app && env | sort' }],
  ['Bash', { command: 'eas env:pull --environment production' }],
  ['Bash', { command: 'security find-generic-password -s gh' }],
];

const allowed = [
  ['Read', { file_path: '/repo/trailquest-backend/.env.example' }],
  ['Read', { file_path: '/repo/trailquest-mobile/src/config/env.ts' }],
  ['Read', { file_path: '/repo/trailquest-mobile/expo-env.d.ts' }],
  ['Grep', { pattern: 'process.env', path: '/repo/trailquest-backend/src' }],
  ['Bash', { command: 'cat .env.example' }],
  ['Bash', { command: 'pnpm env:init' }],
  ['Bash', { command: 'grep -rn "process.env.PORT" src' }],
  ['Bash', { command: 'env NODE_ENV=test pnpm test' }],
  ['Bash', { command: 'gh auth status' }],
  ['Bash', { command: 'gh secret list' }],
  ['Bash', { command: "cat > notes.md <<'EOF'\nCopy the file to .env\nEOF" }],
  ['Bash', { command: 'pnpm verify' }],
];

for (const [tool, input] of blocked) {
  test(`blocks ${tool} ${Object.values(input).join(' ')}`, () => {
    assert.notEqual(findViolation(tool, input), null);
  });
}

for (const [tool, input] of allowed) {
  test(`allows ${tool} ${Object.values(input).join(' ')}`, () => {
    assert.equal(findViolation(tool, input), null);
  });
}
