import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AuthenticationRegistry,
  JwtBearerProvider,
  type JwtClaims,
} from '@nestjs/authentication';
import type { Env } from '../config/env.js';
import { type UserClaims, userClaimsSchema } from '../database/user-claims.js';
import { SupabaseKeys } from './supabase-keys.js';

declare module '@nestjs/authentication' {
  interface AuthenticationTypes {
    user: UserClaims;
  }
}

/** Accepts the access tokens that Supabase Auth signs (ADR-009). */
@Injectable()
export class SupabaseAuth extends JwtBearerProvider<UserClaims> {
  constructor(
    config: ConfigService<Env, true>,
    registry: AuthenticationRegistry,
  ) {
    const issuer = new URL(
      '/auth/v1',
      config.get('SUPABASE_URL', { infer: true }),
    ).href;
    super({
      jwks: new SupabaseKeys(`${issuer}/.well-known/jwks.json`),
      issuer,
      audience: 'authenticated',
      // Asymmetric only: with a shared secret, whoever verifies can also sign.
      algorithms: ['ES256', 'RS256'],
      // Supabase's clock and this one may disagree a little.
      clockTolerance: '30s',
    });
    registry.registerProvider(this);
  }

  validate(claims: JwtClaims): UserClaims | null {
    return userClaimsSchema.safeParse(claims).data ?? null;
  }
}
