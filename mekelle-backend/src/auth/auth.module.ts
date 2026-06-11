import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { PrismaService } from '../prisma/prisma.service';
import { BETTER_AUTH, createAuth, type Auth } from './auth';
import { AuthGuard } from './auth.guard';
import { RolesGuard } from './roles.guard';

/**
 * Provides the Better Auth instance app-wide and registers the auth + roles
 * guards globally. Order matters: AuthGuard is registered first so it runs
 * before RolesGuard.
 */
@Global()
@Module({
  providers: [
    {
      provide: BETTER_AUTH,
      useFactory: (prisma: PrismaService): Auth => createAuth(prisma),
      inject: [PrismaService],
    },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  exports: [BETTER_AUTH],
})
export class AuthModule {}
