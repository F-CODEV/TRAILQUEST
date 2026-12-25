#!/usr/bin/env node
/**
 * Reads docs/ROADMAP.md, the single source of the order and state of the work.
 *
 *   node scripts/roadmap.mjs status          Progress per milestone
 *   node scripts/roadmap.mjs next [--json]   What to do now
 *   node scripts/roadmap.mjs find 7.3        Steps that cover a PRD section
 *   node scripts/roadmap.mjs complete H1-01  Tick a step
 *   node scripts/roadmap.mjs check           Validate the file (used in CI)
 *
 * `next` accepts --closed H1-12,H2-02 with steps whose issue is already closed.
 * The owner closes an issue from the phone; nobody has to edit this file first.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROADMAP = fileURLToPath(new URL('../docs/ROADMAP.md', import.meta.url));
const AREAS = new Set(['backend', 'mobile', 'ambos']);
const OWNER = 'tú';
const WHO = new Set(['sonnet', 'opus', OWNER]);
const STEP_START = /^- \[[ x]\] \*\*/;
const STEP =
  /^- \[(?<mark>[ x])\] \*\*(?<id>[A-Z]\d-\d{2})\*\* · (?<title>[^·]+) · (?<area>[^·]+) · PRD (?<prd>[^·]+) · (?<who>[^·]+) · requiere (?<needs>.+)$/;

const list = (text) => text.split(',').map((item) => item.trim());

export function parse(markdown) {
  const steps = [];
  let milestone = null;
  markdown.split('\n').forEach((line, index) => {
    const heading = /^## (?<id>[A-Z]\d)\. (?<name>.+)$/.exec(line);
    if (heading) milestone = { ...heading.groups };
    if (!STEP_START.test(line)) return;
    const match = STEP.exec(line);
    if (!match) throw new Error(`Line ${index + 1} does not follow the format: ${line}`);
    const { mark, id, title, area, prd, who, needs } = match.groups;
    steps.push({
      id,
      title: title.trim(),
      area: area.trim(),
      prd: list(prd),
      who: who.trim(),
      needs: needs.trim() === 'nada' ? [] : list(needs),
      done: mark === 'x',
      milestone,
    });
  });
  return steps;
}

export function validate(steps) {
  const problems = [];
  const seen = new Set();
  if (steps.length === 0) problems.push('the roadmap has no steps');
  for (const step of steps) {
    if (seen.has(step.id)) problems.push(`${step.id} is repeated`);
    if (!step.id.startsWith(step.milestone?.id ?? '?')) {
      problems.push(`${step.id} is under the wrong milestone`);
    }
    if (!AREAS.has(step.area)) problems.push(`${step.id} has an unknown area: ${step.area}`);
    if (!WHO.has(step.who)) problems.push(`${step.id} has an unknown owner: ${step.who}`);
    for (const need of step.needs) {
      // Requiring only earlier steps also makes cycles impossible.
      if (!seen.has(need)) problems.push(`${step.id} requires ${need}, which is not before it`);
    }
    seen.add(step.id);
  }
  return problems;
}

/**
 * Decides what happens now:
 *   run        Claude implements `step`
 *   owner      the chain stops until the owner finishes `step`
 *   milestone  `milestone` is finished: the owner decides when to start `step`
 *   blocked    `step` still needs the steps in `missing`
 *   finished   nothing left
 */
export function next(steps, { closed = [], justFinished = null } = {}) {
  const isDone = (step) => step.done || closed.includes(step.id);
  const done = new Set(steps.filter(isDone).map((step) => step.id));
  const step = steps.find((candidate) => !isDone(candidate));
  if (!step) return { action: 'finished' };

  const missing = step.needs.filter((need) => !done.has(need));
  if (missing.length > 0) return { action: 'blocked', step, missing };

  const previous = justFinished && steps.find((candidate) => candidate.id === justFinished);
  if (previous && previous.milestone.id !== step.milestone.id) {
    return { action: 'milestone', milestone: previous.milestone, step };
  }
  return { action: step.who === OWNER ? 'owner' : 'run', step };
}

export function find(steps, query) {
  const wanted = query.replace(/^(PRD|§)\s*/i, '').trim().toLowerCase();
  const byId = steps.filter((step) => step.id.toLowerCase() === wanted);
  if (byId.length > 0) return byId;
  const bySection = steps.filter((step) => step.prd.some((s) => s.toLowerCase() === wanted));
  if (bySection.length > 0) return bySection;
  return steps.filter((step) => step.title.toLowerCase().includes(wanted));
}

export function complete(markdown, id) {
  const pending = `- [ ] **${id}** ·`;
  if (markdown.includes(pending)) return markdown.replace(pending, `- [x] **${id}** ·`);
  if (markdown.includes(`- [x] **${id}** ·`)) return markdown;
  throw new Error(`Step ${id} does not exist`);
}

const describe = (step) =>
  `${step.done ? '[x]' : '[ ]'} ${step.id} ${step.title} (${step.area}, PRD ${step.prd.join(', ')}, ${step.who})`;

function option(args, name) {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
}

function main([command, ...args]) {
  const markdown = readFileSync(ROADMAP, 'utf8');
  const steps = parse(markdown);
  switch (command) {
    case 'status': {
      const milestones = new Map(steps.map((step) => [step.milestone.id, step.milestone]));
      for (const { id, name } of milestones.values()) {
        const own = steps.filter((step) => step.milestone.id === id);
        console.log(`${id} ${name}: ${own.filter((s) => s.done).length}/${own.length}`);
      }
      return;
    }
    case 'next': {
      const result = next(steps, {
        closed: (option(args, '--closed') ?? '').split(',').filter(Boolean),
        justFinished: option(args, '--just-finished') || null,
      });
      if (args.includes('--json')) console.log(JSON.stringify(result));
      else console.log(result.action, result.step ? describe(result.step) : '');
      return;
    }
    case 'find': {
      const found = find(steps, args.join(' '));
      if (found.length === 0) throw new Error(`No step matches "${args.join(' ')}"`);
      found.forEach((step) => console.log(describe(step)));
      return;
    }
    case 'complete':
      writeFileSync(ROADMAP, complete(markdown, args[0]));
      console.log(`${args[0]} completed`);
      return;
    case 'check': {
      const problems = validate(steps);
      if (problems.length > 0) throw new Error(`Roadmap problems:\n- ${problems.join('\n- ')}`);
      console.log(`Roadmap is valid: ${steps.length} steps`);
      return;
    }
    default:
      throw new Error('Usage: roadmap.mjs status | next | find <PRD section> | complete <ID> | check');
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
