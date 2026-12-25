#!/usr/bin/env node
/**
 * Decides what the "Claude Next Step" workflow does and writes the result to
 * GITHUB_OUTPUT. Combines the roadmap with the state of issues and PRs.
 *
 * Environment: EVENT (merged | owner-closed | manual | schedule), BRANCH,
 * ISSUE_TITLE and REQUESTED (a step ID or PRD section), plus GH_TOKEN.
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

import { find, next, parse } from '../roadmap.mjs';

/** One per hour: enough to outlast a five-hour usage window. */
const MAX_ATTEMPTS = 6;
const IN_PROGRESS = 'en-progreso';

export const stepFromTitle = (title) => /^\[([A-Z]\d-\d{2})\]/.exec(title ?? '')?.[1] ?? null;
export const stepFromBranch = (branch) =>
  /^claude\/([a-z]\d-\d{2})(?:-|$)/i.exec(branch ?? '')?.[1]?.toUpperCase() ?? null;

/**
 * Reads what the owner asked for in a comment such as
 * "@claude continúa con el paso 7.3 Map Matching". Returns null when the
 * comment is not about advancing the roadmap, and '' for "what comes next".
 */
export function requestFromComment(comment) {
  const match = /^\s*@claude[\s,:]+(?:contin[uú]a|sigue|avanza|empieza|haz)\b(?<rest>[^\n]*)/iu.exec(
    comment ?? '',
  );
  if (!match) return null;
  const rest = match.groups.rest
    .replace(/^\s*(?:con\b)?\s*(?:el\b|la\b)?\s*(?:siguiente\b|pr[oó]ximo\b)?\s*(?:paso\b|hito\b)?/iu, '')
    .replace(/[.!¡]+\s*$/, '')
    .trim();
  const reference = /\b(?:[A-Z]\d-\d{2}|M\d{2}|\d{1,2}(?:\.\d{1,2})?)\b/i.exec(rest);
  return reference ? reference[0] : rest;
}

export function decide({ steps, issues, openBranches, event, branch, issueTitle, requested }) {
  const issueOf = (id) => issues.find((issue) => stepFromTitle(issue.title) === id);
  const withIssue = (result) => {
    if (!result.step) return result;
    const issue = issueOf(result.step.id);
    if (!issue) throw new Error(`Step ${result.step.id} has no issue`);
    return { ...result, issue: issue.number };
  };

  const busy = openBranches.map(stepFromBranch).find(Boolean);
  if (busy) return { action: 'busy', reason: `${busy} still has an open pull request` };

  const closed = issues
    .filter((issue) => issue.state === 'CLOSED' && issue.stateReason === 'COMPLETED')
    .map((issue) => stepFromTitle(issue.title))
    .filter(Boolean);

  if (event === 'schedule') {
    // Resumes a step that was cut short, for example by the usage limit.
    const stuck = issues.find(
      (issue) =>
        issue.state === 'OPEN' && issue.labels.some((label) => label.name === IN_PROGRESS),
    );
    if (!stuck) return { action: 'idle' };
    const attempts = stuck.labels.filter((label) => label.name.startsWith('intento:')).length;
    const step = steps.find((candidate) => candidate.id === stepFromTitle(stuck.title));
    if (!step) return { action: 'idle' };
    return withIssue({
      action: attempts >= MAX_ATTEMPTS ? 'give-up' : 'run',
      step,
      attempt: attempts + 1,
    });
  }

  if (requested) {
    const isDone = (id) => closed.includes(id) || steps.some((s) => s.id === id && s.done);
    const matches = find(steps, requested);
    // A PRD section can span several steps: take the first one still pending.
    const step = matches.find((candidate) => !isDone(candidate.id)) ?? matches[0];
    if (!step) return { action: 'unknown', reason: `No roadmap step matches "${requested}"` };
    if (isDone(step.id)) return withIssue({ action: 'already-done', step });
    const missing = step.needs.filter((need) => !isDone(need));
    if (missing.length > 0) return withIssue({ action: 'blocked', step, missing });
    return withIssue({ action: step.who === 'tú' ? 'owner' : 'run', step, attempt: 1 });
  }

  const justFinished = { merged: stepFromBranch(branch), 'owner-closed': stepFromTitle(issueTitle) };
  const result = next(steps, { closed, justFinished: justFinished[event] ?? null });
  return withIssue({ ...result, attempt: 1 });
}

function main() {
  if (process.argv[2] === 'parse-comment') {
    const request = requestFromComment(process.env.COMMENT);
    const lines = `advance=${request !== null}\nrequest=${request ?? ''}\n`;
    console.log(lines);
    if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, lines);
    return;
  }
  const gh = (...args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8' }));
  const env = process.env;
  const result = decide({
    steps: parse(readFileSync(new URL('../../docs/ROADMAP.md', import.meta.url), 'utf8')),
    issues: gh(
      ...['issue', 'list', '--label', 'roadmap', '--state', 'all', '--limit', '500'],
      ...['--json', 'number,title,state,stateReason,labels'],
    ),
    openBranches: gh('pr', 'list', '--state', 'open', '--json', 'headRefName').map(
      (pr) => pr.headRefName,
    ),
    event: env.EVENT,
    branch: env.BRANCH,
    issueTitle: env.ISSUE_TITLE,
    requested: env.REQUESTED?.trim(),
  });

  const outputs = {
    action: result.action,
    step: result.step?.id ?? '',
    title: result.step?.title ?? '',
    model: result.step?.who === 'opus' ? 'claude-opus-5-6' : 'claude-sonnet-5-6',
    issue: result.issue ?? '',
    attempt: result.attempt ?? '',
    milestone: result.milestone ? `${result.milestone.id}. ${result.milestone.name}` : '',
    missing: result.missing?.join(', ') ?? '',
  };
  console.log(outputs, result.reason ?? '');
  if (env.GITHUB_OUTPUT) {
    const lines = Object.entries(outputs).map(([key, value]) => `${key}=${value}\n`);
    appendFileSync(env.GITHUB_OUTPUT, lines.join(''));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) main();
