// Run with: node --test scripts/roadmap.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { complete, find, next, parse, validate } from './roadmap.mjs';

const sample = (marks) => `# Roadmap
## H1. Base
- [${marks[0]}] **H1-01** · Config · backend · PRD 8.1, 8.2 · sonnet · requiere nada
- [${marks[1]}] **H1-02** · Phones · mobile · PRD 15 · tú · requiere H1-01
## H2. GPS
- [${marks[2]}] **H2-01** · State machine · mobile · PRD 5.1 · opus · requiere H1-02
- [${marks[3]}] **H2-02** · Map Matching · backend · PRD 7.3 · opus · requiere H2-01
`;
const steps = (marks) => parse(sample(marks));

test('runs the first pending step', () => {
  const result = next(steps('    '));
  assert.equal(result.action, 'run');
  assert.equal(result.step.id, 'H1-01');
});

test('stops at a step that belongs to the owner', () => {
  const result = next(steps('x   '), { justFinished: 'H1-01' });
  assert.equal(result.action, 'owner');
  assert.equal(result.step.id, 'H1-02');
});

test('a closed issue counts as done although the box is not ticked', () => {
  const result = next(steps('x   '), { closed: ['H1-02'] });
  assert.equal(result.action, 'run');
  assert.equal(result.step.id, 'H2-01');
});

test('stops when a milestone has just been finished', () => {
  const result = next(steps('xx  '), { justFinished: 'H1-02' });
  assert.equal(result.action, 'milestone');
  assert.equal(result.milestone.id, 'H1');
  assert.equal(result.step.id, 'H2-01');
});

test('starts the next milestone when the owner asks for it', () => {
  assert.equal(next(steps('xx  ')).action, 'run');
});

test('reports missing requirements', () => {
  const reordered = steps('x   ').filter((step) => step.id !== 'H1-02');
  const result = next(reordered);
  assert.equal(result.action, 'blocked');
  assert.deepEqual(result.missing, ['H1-02']);
});

test('reports a finished roadmap', () => {
  assert.equal(next(steps('xxxx')).action, 'finished');
});

test('finds steps by PRD section, ID or title', () => {
  const ids = (query) => find(steps('    '), query).map((step) => step.id);
  assert.deepEqual(ids('7.3'), ['H2-02']);
  assert.deepEqual(ids('PRD 5.1'), ['H2-01']);
  assert.deepEqual(ids('h1-02'), ['H1-02']);
  assert.deepEqual(ids('map matching'), ['H2-02']);
});

test('ticks only the requested step', () => {
  assert.equal(complete(sample('    '), 'H1-01'), sample('x   '));
  assert.equal(complete(sample('x   '), 'H1-01'), sample('x   '));
  assert.throws(() => complete(sample('    '), 'H9-99'), /does not exist/);
});

test('rejects malformed lines and impossible requirements', () => {
  assert.throws(() => parse('## H1. Base\n- [ ] **H1-01** · Config'), /format/);
  const cyclic = sample('    ').replace('requiere nada', 'requiere H2-02');
  assert.match(validate(parse(cyclic)).join(), /H1-01 requires H2-02/);
});

test('the real roadmap is valid and resolves "7.3 Map Matching"', () => {
  const real = parse(readFileSync(new URL('../docs/ROADMAP.md', import.meta.url), 'utf8'));
  assert.deepEqual(validate(real), []);
  assert.deepEqual(find(real, '7.3').map((step) => step.id), ['H4-07']);
});
