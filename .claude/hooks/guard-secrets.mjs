#!/usr/bin/env node
/**
 * PreToolUse hook: stops Claude from opening files that hold credentials.
 *
 * It complements the `permissions.deny` rules in settings.json, which do not
 * cover every way a shell command can read a file. It is a safety net, not a
 * security boundary: production credentials must never be on a machine where
 * the agent runs.
 *
 * Exit code 2 blocks the call and shows stderr to Claude. Anything else lets it
 * through.
 */
import { pathToFileURL } from 'node:url';

/** File names that hold credentials. `.env.example` is allowed on purpose. */
const SECRET_FILE = new RegExp(
  [
    String.raw`(^|[\s'"=/(<>:@,;|&\x60])\.env(?!\.example\b)(\.[\w-]+)*(?=$|[\s'")<>:;|&,\x60*])`,
    String.raw`[\w*-]\.(p8|p12|jks|keystore|pem|mobileprovision)(?=$|[\s'")<>:;|&,\x60])`,
    String.raw`(google-services\.json|GoogleService-Info\.plist|service-account[\w-]*\.json)`,
    String.raw`(^|[\s'"=/])credentials\.json`,
    String.raw`\.(config/gh|supabase|expo|ssh|aws)/(hosts\.yml|access-token|state\.json|id_\w+|credentials)`,
    String.raw`(^|[\s'"/~])\.netrc`,
  ].join('|'),
);

/** Commands that print credentials without naming a file. */
const SECRET_COMMAND = new RegExp(
  [
    String.raw`\bgh\s+auth\s+(token|status\s+.*(--show-token|-t\b))`,
    String.raw`\bsecurity\s+(find|dump)-`,
    String.raw`(^|[;&|(]\s*)printenv\b`,
    String.raw`(^|[;&|(]\s*)env\s*($|[;&|>)])`,
    String.raw`\beas(-cli\S*)?\s+(credentials|env:(pull|get|list))`,
    String.raw`\bsupabase\s+projects\s+api-keys`,
  ].join('|'),
  'm',
);

/** Heredoc bodies are text being written, not files being read. */
export function stripHeredocs(command) {
  return command.replace(
    /<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n\s*\2(?=\n|$)/g,
    '<<$2$3',
  );
}

/** Returns why the call must be blocked, or null when it is fine. */
export function findViolation(toolName, input) {
  if (toolName === 'Bash') {
    const command = stripHeredocs(String(input.command ?? ''));
    if (SECRET_COMMAND.test(command)) return 'the command prints credentials';
    if (SECRET_FILE.test(command)) return 'the command touches a credentials file';
    return null;
  }
  const paths = [input.file_path, input.notebook_path, input.path, input.glob];
  if (toolName === 'Glob') paths.push(input.pattern);
  return paths.some((path) => path && SECRET_FILE.test(String(path)))
    ? 'the path is a credentials file'
    : null;
}

async function main() {
  let raw = '';
  for await (const chunk of process.stdin) raw += chunk;
  const { tool_name: toolName, tool_input: input } = JSON.parse(raw);
  const violation = findViolation(toolName, input ?? {});
  if (violation) {
    console.error(
      `Blocked by .claude/hooks/guard-secrets.mjs: ${violation}. ` +
        'Use .env.example to learn which variables exist, and ask the owner to set real values.',
    );
    process.exit(2);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) await main();
