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
const REVIEW = 'Claude Code Review';
/**
 * Commit statuses that mark a commit as handled. They are separate because a
 * review that could not run, once repeated, may still ask for a correction.
 */
const CORRECTED = 'autocorreccion';
const REVIEW_REPORTED = 'autocorreccion/revision';

/** `runs` must be sorted from newest to oldest, as `gh run list` returns them. */
export function decide({ runs, labels, handled = [] }) {
  const required = ['CI', REVIEW, ...(labels.includes('e2e') ? ['E2E Mobile'] : [])];
  const latest = required.map((name) =>
    runs.find((run) => run.workflowName === name && run.conclusion !== 'skipped'),
  );
  if (latest.some((run) => !run || run.status !== 'completed' || run.conclusion === 'cancelled')) {
    return { action: 'wait' };
  }
  const failed = latest.filter((run) => run.conclusion !== 'success');
  const problems = failed.map((run) => run.workflowName);
  if (labels.includes('revision:cambios')) problems.push('review');
  if (problems.length === 0) return { action: 'ready' };
  // Every workflow that ends asks again about the same commit.
  if (problems.includes(REVIEW)) {
    return handled.includes(REVIEW_REPORTED)
      ? { action: 'wait' }
      : {
          action: 'help',
          reason: 'la revisión automática no pudo ejecutarse',
          status: REVIEW_REPORTED,
        };
  }
  if (handled.includes(CORRECTED)) return { action: 'wait' };

  const rounds = labels.filter((label) => label.startsWith('autocorreccion:')).length;
  if (rounds >= MAX_ROUNDS) {
    return {
      action: 'help',
      reason: `siguen los problemas tras ${MAX_ROUNDS} correcciones`,
      status: CORRECTED,
    };
  }
  return {
    action: 'fix',
    round: rounds + 1,
    problems,
    failedRuns: failed.map((run) => run.databaseId),
  };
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
      handled: gh('api', `repos/{owner}/{repo}/commits/${HEAD_SHA}/statuses`).map(
        (status) => status.context,
      ),
    });
  }

  const outputs = {
    action: result.action,
    pr: pr?.number ?? '',
    round: result.round ?? '',
    problems: result.problems?.join(' and ') ?? '',
    failed_runs: result.failedRuns?.join(' ') ?? '',
    reason: result.reason ?? '',
    status: result.status ?? '',
  };
  console.log(outputs);
  if (GITHUB_OUTPUT) {
    const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}\n`);
    appendFileSync(GITHUB_OUTPUT, lines.join(''));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
