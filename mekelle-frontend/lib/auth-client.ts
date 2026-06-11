import { createAuthClient } from "better-auth/react";
import { config } from "./config";

/**
 * Better Auth client instance.
 * Connects to the backend auth API (a separate Better Auth server).
 */
export const authClient = createAuthClient({
  baseURL: config.api.authUrl,
});

/**
 * Re-export auth client methods for convenience.
 */
export const { signIn, signUp, signOut, useSession, resetPassword } =
  authClient;
