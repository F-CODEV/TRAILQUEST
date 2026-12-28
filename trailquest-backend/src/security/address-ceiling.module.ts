import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AddressCeilingGuard } from './address-ceiling.guard.js';

/** Global guards run in module order: import this one before `AuthModule`. */
@Module({
  providers: [{ provide: APP_GUARD, useClass: AddressCeilingGuard }],
})
export class AddressCeilingModule {}
