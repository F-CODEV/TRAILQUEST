import { Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { Database } from '../../database/database.js';
import { profiles } from '../../database/schema.js';
import type { UserClaims } from '../../database/user-claims.js';
import type { Profile, ProfileChanges } from './profile.schemas.js';

/** Reads and writes the profile of the user in the claims, and no other. */
@Injectable()
export class ProfileRepository {
  constructor(private readonly database: Database) {}

  async find(user: UserClaims): Promise<Profile | undefined> {
    const [profile] = await this.database.asUser(user, (tx) =>
      tx.select().from(profiles).where(eq(profiles.id, user.sub)),
    );
    return profile;
  }

  async update(
    user: UserClaims,
    changes: ProfileChanges,
  ): Promise<Profile | undefined> {
    const [profile] = await this.database.asUser(user, (tx) =>
      tx
        .update(profiles)
        .set(changes)
        .where(eq(profiles.id, user.sub))
        .returning(),
    );
    return profile;
  }
}
