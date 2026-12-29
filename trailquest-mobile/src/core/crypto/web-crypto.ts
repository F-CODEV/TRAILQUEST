import {
  CryptoDigestAlgorithm,
  digest as expoDigest,
  getRandomValues,
} from 'expo-crypto';

/**
 * The two functions of WebCrypto that Supabase Auth uses to protect the links of
 * its emails (PKCE). React Native has no WebCrypto, and without it the library
 * would fall back to `Math.random` and send the secret without hashing it.
 */
export function installWebCrypto(target: object = globalThis): void {
  if (Reflect.get(target, 'crypto') !== undefined) return;

  Object.defineProperty(target, 'crypto', {
    configurable: true,
    value: {
      getRandomValues,
      subtle: {
        digest: (algorithm: string, data: BufferSource) =>
          algorithm === 'SHA-256'
            ? expoDigest(CryptoDigestAlgorithm.SHA256, data)
            : Promise.reject(new Error('Unsupported digest algorithm')),
      },
    },
  });
}
