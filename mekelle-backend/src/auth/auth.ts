import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin as adminPlugin } from 'better-auth/plugins';
import type { PrismaClient } from '../generated/prisma/client';

/**
 * Better Auth server instance for the Mekelle blog.
 *
 * Intentionally minimal for now: email + password, plus the admin plugin so
 * users carry a `role` (ADMIN / WRITER / PUBLIC) that our RolesGuard reads.
 * Magic-link, social login and email delivery are deferred.
 */
export function createAuth(prisma: PrismaClient) {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:3006',
    basePath: '/api/auth',
    secret: process.env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, { provider: 'postgresql' }),

    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
    },

    plugins: [
      adminPlugin({
        // Everyone who registers can write by default; admins are flagged for
        // admin-only endpoints. PUBLIC remains available as a demote/read-only role.
        defaultRole: 'WRITER',
        adminRoles: ['ADMIN'],
      }),
    ],

    trustedOrigins: [
      process.env.FRONTEND_URL ?? 'http://localhost:3000',
      process.env.BETTER_AUTH_URL ?? 'http://localhost:3006',
    ],

    advanced: {
      defaultCookieAttributes: {
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  });
}

export type Auth = ReturnType<typeof createAuth>;

export const BETTER_AUTH = 'BETTER_AUTH';
