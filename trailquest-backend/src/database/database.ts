import { Injectable } from '@nestjs/common';
import { InjectDrizzle } from '@nestjs/drizzle';
import { sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { type UserClaims, userClaimsSchema } from './user-claims.js';

export type Transaction = Parameters<
  Parameters<NodePgDatabase['transaction']>[0]
>[0];

/**
 * The only way to the data. The connection's own role skips row level security,
 * so it is never handed out: queries run as `authenticated`.
 */
@Injectable()
export class Database {
  constructor(@InjectDrizzle() private readonly db: NodePgDatabase) {}

  /**
   * Runs `work` in a transaction as that user, so that the policies apply even
   * if a query forgets its filter. With `null` there is no user, and no rows.
   * Both settings end with the transaction.
   */
  async asUser<Result>(
    claims: UserClaims | null,
    work: (tx: Transaction) => Promise<Result>,
  ): Promise<Result> {
    const setting =
      claims === null
        ? ''
        : JSON.stringify({
            ...userClaimsSchema.parse(claims),
            role: 'authenticated',
          });
    return this.db.transaction(async (tx) => {
      await tx.execute(
        sql`select set_config('role', 'authenticated', true),
          set_config('request.jwt.claims', ${setting}, true)`,
      );
      return work(tx);
    });
  }

  /** Rejects unless the database answers a query. */
  async ping(): Promise<void> {
    await this.db.execute(sql`select 1`);
  }
}
