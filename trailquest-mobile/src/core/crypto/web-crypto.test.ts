import { installWebCrypto } from './web-crypto';

jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA-256' },
  getRandomValues: (array: Uint32Array) => array.fill(7),
  digest: (algorithm: string) => Promise.resolve(algorithm),
}));

interface Installed {
  getRandomValues: (array: Uint32Array) => Uint32Array;
  subtle: { digest: (algorithm: string, data: Uint8Array) => Promise<unknown> };
}

describe('installWebCrypto', () => {
  it('provides random values and SHA-256 from the device', async () => {
    const target: { crypto?: Installed } = {};

    installWebCrypto(target);

    expect(target.crypto?.getRandomValues(new Uint32Array(2))).toEqual(
      new Uint32Array([7, 7]),
    );
    await expect(target.crypto?.subtle.digest('SHA-256', new Uint8Array())).resolves.toBe(
      'SHA-256',
    );
    await expect(
      target.crypto?.subtle.digest('SHA-1', new Uint8Array()),
    ).rejects.toThrow();
  });

  it('leaves an existing implementation in place', () => {
    const existing = {};
    const target = { crypto: existing };

    installWebCrypto(target);

    expect(target.crypto).toBe(existing);
  });
});
