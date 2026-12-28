import { Logger, ServiceUnavailableException } from '@nestjs/common';
import { JwksClient } from '@nestjs/authentication';
import { z } from 'zod';

const MAX_AGE_MS = 10 * 60 * 1000;

const keySetSchema = z.looseObject({ keys: z.array(z.unknown()) });

/**
 * The public keys of Supabase, never trusted more than ten minutes after
 * their download (ADR-009).
 *
 * The library keeps serving the last keys while it cannot download new ones.
 * Past that age this refuses instead, so that a key Supabase withdrew does
 * not stay trusted for as long as an outage lasts.
 */
export class SupabaseKeys extends JwksClient {
  private readonly logger = new Logger(SupabaseKeys.name);
  private readonly download: { at: number };

  constructor(uri: string) {
    const download = { at: -Infinity };
    super(uri, {
      // Shorter than the limit: there is time to retry a failed renewal.
      cacheTtl: '9m',
      // Between downloads caused by a key ID that is not in the set.
      cooldown: '30s',
      fetch: async (input, init) => {
        const response = await fetch(input, init);
        const body: unknown = response.ok
          ? await response.clone().json()
          : undefined;
        if (keySetSchema.safeParse(body).success) download.at = Date.now();
        return response;
      },
    });
    this.download = download;
  }

  override async getKey(header: Parameters<JwksClient['getKey']>[0]) {
    const [result] = await Promise.allSettled([super.getKey(header)]);
    // With no recent keys nothing can be said about the token: 503, not a 401
    // that would make the app drop a session that may be fine.
    if (Date.now() - this.download.at >= MAX_AGE_MS) {
      this.logger.warn('Signing keys are unavailable');
      throw new ServiceUnavailableException();
    }
    if (result.status === 'rejected') throw result.reason;
    return result.value;
  }
}
