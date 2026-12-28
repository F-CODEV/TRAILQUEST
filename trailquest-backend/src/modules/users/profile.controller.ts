import { Body, Controller, Get, Patch } from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { DomainError } from '../../common/errors/domain-error.js';
import { BODY_ERRORS, Endpoint } from '../../common/http/endpoint.js';
import type { UserClaims } from '../../database/user-claims.js';
import { ProfileRepository } from './profile.repository.js';
import {
  type Profile,
  type ProfileChanges,
  profileSchema,
  updateProfileSchema,
} from './profile.schemas.js';

/** A token outlives its account for a while; the profile does not. */
function answer(profile: Profile | undefined): Profile {
  if (profile === undefined) {
    throw new DomainError('not_found', 'PROFILE_NOT_FOUND');
  }
  return profileSchema.parse(profile);
}

@Controller('users/me')
export class ProfileController {
  constructor(private readonly profiles: ProfileRepository) {}

  @Get()
  @Endpoint({
    id: 'getOwnProfile',
    summary: 'Read the profile of the signed-in user',
    answers: profileSchema,
    errors: { 404: 'PROFILE_NOT_FOUND' },
  })
  async read(@CurrentUser() user: UserClaims): Promise<Profile> {
    return answer(await this.profiles.find(user));
  }

  @Patch()
  @Endpoint({
    id: 'updateOwnProfile',
    summary: 'Change the profile of the signed-in user',
    answers: profileSchema,
    errors: { ...BODY_ERRORS, 404: 'PROFILE_NOT_FOUND' },
  })
  async change(
    @CurrentUser() user: UserClaims,
    @Body({ schema: updateProfileSchema }) changes: ProfileChanges,
  ): Promise<Profile> {
    return answer(await this.profiles.update(user, changes));
  }
}
