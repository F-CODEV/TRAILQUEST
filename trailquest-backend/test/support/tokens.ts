/** Reads and forges JSON Web Tokens. */
import {
  createHmac,
  generateKeyPairSync,
  type KeyObject,
  randomUUID,
  sign,
} from 'node:crypto';
import { z } from 'zod';

const objectSchema = z.record(z.string(), z.unknown());

const encode = (value: unknown) =>
  Buffer.from(JSON.stringify(value)).toString('base64url');

export function decodeToken(token: string) {
  const part = (index: number) =>
    objectSchema.parse(
      JSON.parse(
        Buffer.from(token.split('.')[index] ?? '', 'base64url').toString(),
      ),
    );
  return { header: part(0), claims: part(1) };
}

/** An ES256 key pair, with its public half as a key set publishes it. */
export function signingKey() {
  const { privateKey, publicKey } = generateKeyPairSync('ec', {
    namedCurve: 'P-256',
  });
  const kid = randomUUID();
  const jwk = {
    ...publicKey.export({ format: 'jwk' }),
    kid,
    alg: 'ES256',
    use: 'sig',
  };
  return { kid, privateKey, publicKey, jwk };
}

export function es256Token(
  header: Record<string, unknown>,
  claims: Record<string, unknown>,
  key: KeyObject,
): string {
  const input = `${encode({ ...header, alg: 'ES256' })}.${encode(claims)}`;
  const signature = sign('sha256', Buffer.from(input), {
    key,
    dsaEncoding: 'ieee-p1363',
  });
  return `${input}.${signature.toString('base64url')}`;
}

export function hs256Token(
  header: Record<string, unknown>,
  claims: Record<string, unknown>,
  secret: string,
): string {
  const input = `${encode({ ...header, alg: 'HS256' })}.${encode(claims)}`;
  const signature = createHmac('sha256', secret).update(input).digest();
  return `${input}.${signature.toString('base64url')}`;
}

export function unsignedToken(
  header: Record<string, unknown>,
  claims: Record<string, unknown>,
): string {
  return `${encode({ ...header, alg: 'none' })}.${encode(claims)}.`;
}
