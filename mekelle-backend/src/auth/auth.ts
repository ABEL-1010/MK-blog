import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { admin as adminPlugin, magicLink } from 'better-auth/plugins';
import { AuditAction, type PrismaClient } from '../generated/prisma/client';
import {
  sendMagicLinkEmail,
  sendPasswordResetEmail,
  sendVerificationEmail,
} from '../email/mailer';
import { assignUniqueName } from '../common/username/generate-name';

// Google sign-in is enabled only when credentials are present, so the app still
// boots cleanly in dev without them.
function getSocialProviders() {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) return undefined;
  return {
    google: { clientId, clientSecret, prompt: 'select_account' as const },
  };
}

/**
 * Better Auth server instance for the Mekelle blog.
 *
 * Supports: email + password, Google sign-in, passwordless magic links,
 * email verification, and password reset. The admin plugin gives each user a
 * `role` (ADMIN / WRITER / PUBLIC) read by our RolesGuard.
 */
export function createAuth(prisma: PrismaClient) {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL ?? 'http://localhost:51212',
    basePath: '/api/auth',
    secret: process.env.BETTER_AUTH_SECRET,

    database: prismaAdapter(prisma, { provider: 'postgresql' }),

    socialProviders: getSocialProviders(),
    account: {
      accountLinking: {
        trustedProviders: ['google'],
      },
    },

    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
      sendResetPassword: async ({ user, url }) => {
        await sendPasswordResetEmail({ email: user.email, url });
      },
    },

    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({ user, url }) => {
        await sendVerificationEmail({ email: user.email, url });
      },
    },

    plugins: [
      adminPlugin({
        // Everyone who registers can write by default; admins are flagged for
        // admin-only endpoints. PUBLIC remains available as a demote/read-only role.
        defaultRole: 'WRITER',
        adminRoles: ['ADMIN'],
      }),
      magicLink({
        expiresIn: Number(process.env.MAGIC_LINK_EXPIRES_IN_SECONDS ?? 60 * 15),
        sendMagicLink: async ({ email, url }) => {
          await sendMagicLinkEmail({ email, url });
        },
      }),
    ],

    databaseHooks: {
      // Assign a Reddit-style display name on sign-up, overriding whatever the
      // client sent (or the name a social provider supplied). Runs for every
      // provider — email/password, Google, magic link — so all users get an
      // anonymous, server-controlled handle. `name` is not yet DB-unique
      // (Phase 4 adds the constraint), so we probe with findFirst.
      user: {
        create: {
          before: async (user) => {
            const name = await assignUniqueName(async (candidate) => {
              const existing = await prisma.user.findFirst({
                where: { name: candidate },
                select: { id: true },
              });
              return existing !== null;
            });
            return { data: { ...user, name } };
          },
        },
      },

      // Record a SIGN_IN in the audit log whenever a session is created.
      session: {
        create: {
          after: async (session) => {
            const s = session as { userId: string; ipAddress?: string | null };
            try {
              const user = await prisma.user.findUnique({
                where: { id: s.userId },
                select: { name: true },
              });
              await prisma.auditLog.create({
                data: {
                  action: AuditAction.SIGN_IN,
                  actorId: s.userId,
                  actorName: user?.name ?? null,
                  ip: s.ipAddress ?? null,
                },
              });
            } catch {
              // Auditing must never block authentication.
            }
          },
        },
      },
    },

    trustedOrigins: [
      process.env.FRONTEND_URL ?? 'http://localhost:3000',
      process.env.BETTER_AUTH_URL ?? 'http://localhost:51212',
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
