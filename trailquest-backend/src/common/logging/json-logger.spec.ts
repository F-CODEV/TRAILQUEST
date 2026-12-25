import { SafeError } from '../errors/safe-error.js';
import { JsonLogger } from './json-logger.js';

// Built from parts so that secret scanners do not take it for a real token.
const token = ['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiJ0ZXN0In0', 'c2ln'].join('.');
const email = 'runner@example.com';
const latitude = 12.345678;
const longitude = -45.678901;
const sensitive = {
  latitude,
  longitude,
  position: { latitude, longitude },
  email,
  token,
  authorization: `Bearer ${token}`,
};

// Vitest types its matchers as `any`.
const anyString: unknown = expect.any(String);
const anyArray: unknown = expect.any(Array);

function capture() {
  const lines: string[] = [];
  const logger = new JsonLogger((line) => lines.push(line));
  const entries = () =>
    lines.map((line): unknown => JSON.parse(line.trimEnd()));
  return { logger, lines, entries };
}

function expectNothingSensitive(output: string) {
  for (const value of [
    String(latitude),
    String(longitude),
    email,
    token,
    'eyJ',
  ]) {
    expect(output).not.toContain(value);
  }
}

describe('JsonLogger', () => {
  it('writes one JSON object per line with level, time and context', () => {
    const { logger, lines, entries } = capture();

    logger.log('Server ready', 'Bootstrap');

    expect(lines).toHaveLength(1);
    expect(lines[0]?.endsWith('\n')).toBe(true);
    expect(entries()[0]).toEqual({
      timestamp: anyString,
      level: 'log',
      context: 'Bootstrap',
      message: 'Server ready',
    });
  });

  it('keeps the allowed fields and drops the rest', () => {
    const { logger, entries } = capture();

    logger.log(
      'Request completed',
      {
        method: 'GET',
        route: '/api/v1/health',
        statusCode: 200,
        durationMs: 3,
        userName: 'Ada',
      },
      'Http',
    );

    expect(entries()[0]).toEqual({
      timestamp: anyString,
      level: 'log',
      context: 'Http',
      message: 'Request completed',
      method: 'GET',
      route: '/api/v1/health',
      statusCode: 200,
      durationMs: 3,
    });
  });

  it('drops an allowed field whose value has another shape', () => {
    const { logger, entries } = capture();

    logger.log({ method: email, statusCode: latitude, durationMs: 1 });

    expect(entries()[0]).toEqual({
      timestamp: anyString,
      level: 'log',
      durationMs: 1,
    });
  });

  it('RNF-04: logs no coordinates, email or token from an object', () => {
    const { logger, lines } = capture();

    logger.log(sensitive);
    logger.warn('Point received', sensitive);
    logger.error('Point rejected', sensitive, 'Sync');
    logger.log([sensitive]);
    logger.log({ route: `/api/v1/users/${email}/${token}` });

    expect(lines).toHaveLength(5);
    expectNothingSensitive(lines.join(''));
  });

  it('RNF-04: redacts them when they are written into the text', () => {
    const { logger, lines } = capture();

    logger.log(`User ${email} at ${latitude},${longitude} with ${token}`);
    logger.warn('Retrying', `Bearer opaque-7f3a for ${email}`);
    logger.log(latitude);
    logger.log(`lat${latitude}_lng${longitude}`);
    logger.log('postgresql://admin:hunter2-7f3a@db.internal:5432/app');

    const output = lines.join('');
    expectNothingSensitive(output);
    expect(output).not.toContain('opaque-7f3a');
    expect(output).not.toContain('hunter2-7f3a');
    expect(output).toContain('[redacted]');
  });

  it('RNF-04: logs the frames of an error, never its message', () => {
    const { logger, lines, entries } = capture();
    const error = new Error(`duplicate key (name)=(Ada)\n    at ${email}:1:1`);

    logger.error(Object.assign(error, { code: '23505' }));

    expect(lines.join('')).not.toContain('Ada');
    expectNothingSensitive(lines.join(''));
    expect(entries()[0]).toMatchObject({
      level: 'error',
      error: {
        name: 'Error',
        code: '23505',
        stack: anyArray,
      },
    });
    expect(lines.join('')).toContain('json-logger.spec.ts');
  });

  it('logs the message of an error that is safe by construction', () => {
    const { logger, entries } = capture();

    logger.error(new SafeError('Invalid configuration: PORT is invalid'));

    expect(entries()[0]).toMatchObject({
      error: { message: 'Invalid configuration: PORT is invalid' },
    });
  });

  it('reads the stack that Nest passes as text', () => {
    const { logger, entries } = capture();
    const stack = `Error: ${email}\n    at run (/app/main.js:3:7)`;

    logger.error('Boot failed', stack, 'Bootstrap');

    expect(entries()[0]).toMatchObject({
      context: 'Bootstrap',
      message: 'Boot failed',
      error: { stack: ['at run (/app/main.js:3:7)'] },
    });
  });
});
