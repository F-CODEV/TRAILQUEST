#!/usr/bin/env node
/**
 * Decides what happens to a pull request opened by Claude once its checks end:
 * wait, fix, ready for the owner, or ask the owner for help.
 *
 * Environment: BRANCH, HEAD_SHA and GH_TOKEN.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const MAX_ROUNDS = 2;
const REQUIRED = ['CI', 'Claude Code Review'];

/** `runs` must be sorted from newest to oldest, as `gh run list` returns them. */
export function decide({ runs, labels }) {
  const latest = REQUIRED.map((name) => runs.find((run) => run.workflowName === name));
  if (latest.some((run) => !run || run.status !== 'completed' || run.conclusion === 'cancelled')) {
    return { action: 'wait' };
  }
  const [ci, review] = latest;
  if (review.conclusion !== 'success') {
    return { action: 'help', reason: 'la revisión automática no pudo ejecutarse' };
  }

  const problems = [];
  if (ci.conclusion !== 'success') problems.push('CI');
  if (labels.includes('revision:cambios')) problems.push('review');
  if (problems.length === 0) return { action: 'ready' };

  const rounds = labels.filter((label) => label.startsWith('autocorreccion:')).length;
  if (rounds >= MAX_ROUNDS) {
    return { action: 'help', reason: `siguen los problemas tras ${MAX_ROUNDS} correcciones` };
  }
  return { action: 'fix', round: rounds + 1, problems, ciRun: ci.databaseId };
}

function main() {
  const { BRANCH, HEAD_SHA, GITHUB_OUTPUT } = process.env;
  const gh = (...args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));
  const [pr] = gh(
    ...['pr', 'list', '--head', BRANCH, '--state', 'open'],
    ...['--json', 'number,headRefOid,labels'],
  );

  let result = { action: 'wait' };
  if (pr && pr.headRefOid === HEAD_SHA) {
    result = decide({
      runs: gh(
        ...['run', 'list', '--commit', HEAD_SHA, '--event', 'pull_request', '--limit', '30'],
        ...['--json', 'workflowName,status,conclusion,databaseId'],
      ),
      labels: pr.labels.map((label) => label.name),
    });
  }

  const outputs = {
    action: result.action,
    pr: pr?.number ?? '',
    round: result.round ?? '',
    problems: result.problems?.join(' and ') ?? '',
    ci_run: result.ciRun ?? '',
    reason: result.reason ?? '',
  };
  console.log(outputs);
  if (GITHUB_OUTPUT) {
    const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}\n`);
    appendFileSync(GITHUB_OUTPUT, lines.join(''));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
