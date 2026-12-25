// Run with: node --test scripts/ci/ci.test.mjs
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parse } from '../roadmap.mjs';
import {
  decide as nextStep,
  requestFromComment,
  stepFromBranch,
  stepFromTitle,
} from './next-step.mjs';
import { decide as prState } from './pr-state.mjs';

const steps = parse(`## H1. Base
- [ ] **H1-01** · Config · backend · PRD 8.1 · sonnet · requiere nada
- [ ] **H1-02** · Phones · mobile · PRD 15 · tú · requiere H1-01
## H2. GPS
- [ ] **H2-01** · Engine · mobile · PRD 5.1 · opus · requiere H1-02
`);
const issue = (number, id, state = 'OPEN', labels = []) => ({
  number,
  title: `[${id}] x`,
  state,
  stateReason: state === 'CLOSED' ? 'COMPLETED' : '',
  labels: labels.map((name) => ({ name })),
});
const base = { steps, openBranches: [], event: 'manual' };
const all = (...states) => ['H1-01', 'H1-02', 'H2-01'].map((id, i) => issue(i + 1, id, states[i]));

describe('next step', () => {
  test('reads step IDs from titles and branches', () => {
    assert.equal(stepFromTitle('[H4-07] Map Matching'), 'H4-07');
    assert.equal(stepFromTitle('Fix H4-07'), null);
    assert.equal(stepFromBranch('claude/h4-07-map-matching'), 'H4-07');
    assert.equal(stepFromBranch('claude/issue-12-2026'), null);
  });

  test('understands what the owner writes from the phone', () => {
    const cases = {
      '@claude continúa con el paso 7.3 Map Matching': '7.3',
      '@claude continua con H4-07': 'H4-07',
      '@claude sigue con M07': 'M07',
      '@claude continúa con Map Matching.': 'Map Matching',
      '@claude continúa': '',
      '@claude continúa con el siguiente paso': '',
      '@claude corrige el formato de la fecha': null,
      '@claude ¿por qué continúa fallando?': null,
      'Hola @claude continúa': null,
    };
    for (const [comment, expected] of Object.entries(cases)) {
      assert.equal(requestFromComment(comment), expected, comment);
    }
  });

  test('an unknown request does nothing', () => {
    const result = nextStep({ ...base, issues: all(), requested: 'pagos' });
    assert.equal(result.action, 'unknown');
  });

  test('merging a step hands over to the owner when the next one is theirs', () => {
    const issues = all('CLOSED');
    const result = nextStep({ ...base, issues, event: 'merged', branch: 'claude/h1-01-config' });
    assert.deepEqual([result.action, result.step.id, result.issue], ['owner', 'H1-02', 2]);
  });

  test('finishing the last step of a milestone stops the chain', () => {
    const issues = all('CLOSED', 'CLOSED');
    const result = nextStep({ ...base, issues, event: 'owner-closed', issueTitle: '[H1-02] x' });
    assert.deepEqual([result.action, result.milestone.id], ['milestone', 'H1']);
  });

  test('a manual run starts the next milestone', () => {
    const result = nextStep({ ...base, issues: all('CLOSED', 'CLOSED') });
    assert.deepEqual([result.action, result.step.id], ['run', 'H2-01']);
  });

  test('an open step pull request keeps everything waiting', () => {
    const result = nextStep({ ...base, issues: all(), openBranches: ['claude/h1-01-config'] });
    assert.equal(result.action, 'busy');
  });

  test('a requested section with missing requirements is blocked', () => {
    const result = nextStep({ ...base, issues: all(), requested: '5.1' });
    assert.deepEqual([result.action, result.missing], ['blocked', ['H1-02']]);
  });

  test('an issue closed as not planned does not count as done', () => {
    const issues = all('CLOSED');
    issues[0].stateReason = 'NOT_PLANNED';
    assert.equal(nextStep({ ...base, issues }).step.id, 'H1-01');
  });

  test('the schedule only resumes interrupted work, six times at most', () => {
    const scheduled = (labels) =>
      nextStep({ ...base, event: 'schedule', issues: [issue(1, 'H1-01', 'OPEN', labels)] });
    assert.equal(scheduled([]).action, 'idle');
    assert.equal(scheduled(['en-progreso', 'intento:1']).action, 'run');
    assert.equal(scheduled(['en-progreso', 'intento:1']).attempt, 2);
    const spent = ['en-progreso', ...[1, 2, 3, 4, 5, 6].map((n) => `intento:${n}`)];
    assert.equal(scheduled(spent.slice(0, -1)).action, 'run');
    assert.equal(scheduled(spent).action, 'give-up');
  });
});

describe('pull request state', () => {
  const run = (workflowName, conclusion, status = 'completed') => ({
    workflowName,
    conclusion,
    status,
    databaseId: 7,
  });
  const review = run('Claude Code Review', 'success');

  test('waits until both workflows end', () => {
    assert.equal(prState({ runs: [run('CI', 'success')], labels: [] }).action, 'wait');
    const running = run('CI', '', 'in_progress');
    assert.equal(prState({ runs: [running, review], labels: [] }).action, 'wait');
  });

  test('is ready when CI passes and the review has nothing blocking', () => {
    assert.equal(prState({ runs: [run('CI', 'success'), review], labels: [] }).action, 'ready');
  });

  test('fixes CI and review problems, twice at most', () => {
    const runs = [run('CI', 'failure'), review];
    const first = prState({ runs, labels: ['revision:cambios'] });
    assert.deepEqual([first.action, first.round, first.problems], ['fix', 1, ['CI', 'review']]);
    assert.equal(prState({ runs, labels: ['autocorreccion:1'] }).round, 2);
    const spent = prState({ runs, labels: ['autocorreccion:1', 'autocorreccion:2'] });
    assert.equal(spent.action, 'help');
  });

  test('asks for help when the review could not run', () => {
    const runs = [run('CI', 'success'), run('Claude Code Review', 'failure')];
    assert.equal(prState({ runs, labels: [] }).action, 'help');
  });

  test('corrects or reports each commit only once', () => {
    const handled = ['autocorreccion'];
    const runs = [run('CI', 'failure'), review];
    assert.equal(prState({ runs, labels: ['autocorreccion:1'], handled }).action, 'wait');
    const spent = ['autocorreccion:1', 'autocorreccion:2'];
    assert.equal(prState({ runs, labels: spent, handled }).action, 'wait');
    const passing = [run('CI', 'success'), review];
    assert.equal(prState({ runs: passing, labels: [], handled }).action, 'ready');
  });

  test('a review that is repeated after failing can still ask for a correction', () => {
    const ci = run('CI', 'success');
    const failed = [ci, run('Claude Code Review', 'failure')];
    const { action, status } = prState({ runs: failed, labels: [] });
    assert.equal(action, 'help');
    assert.equal(prState({ runs: failed, labels: [], handled: [status] }).action, 'wait');
    const labels = ['revision:cambios'];
    assert.equal(prState({ runs: [ci, review], labels, handled: [status] }).action, 'fix');
  });

  test('a pull request with the e2e label also needs the Maestro flows', () => {
    const passing = [run('CI', 'success'), review];
    const labels = ['e2e'];
    assert.equal(prState({ runs: passing, labels }).action, 'wait');
    const skipped = [run('E2E Mobile', 'skipped'), ...passing];
    assert.equal(prState({ runs: skipped, labels }).action, 'wait');
    const failing = prState({ runs: [run('E2E Mobile', 'failure'), ...passing], labels });
    assert.deepEqual([failing.action, failing.problems], ['fix', ['E2E Mobile']]);
    assert.deepEqual(failing.failedRuns, [7]);
    assert.equal(prState({ runs: [run('E2E Mobile', 'success'), ...passing], labels }).action, 'ready');
  });

  test('uses the newest run of each workflow', () => {
    const runs = [run('CI', 'success'), run('CI', 'failure'), review];
    assert.equal(prState({ runs, labels: [] }).action, 'ready');
  });
});
