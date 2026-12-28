import { Module } from '@nestjs/common';
import { AuthenticationModule } from '@nestjs/authentication';
import { SupabaseAuth } from './supabase-auth.provider.js';

/**
 * Puts every route behind a token. A route opts out with `@Public()`; nothing
 * else opens it.
 */
@Module({
  // Nothing to configure: Supabase owns sign-in, sessions and refresh tokens.
  imports: [AuthenticationModule.forRoot({})],
  providers: [SupabaseAuth],
})
export class AuthModule {}
