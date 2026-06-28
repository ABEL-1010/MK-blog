import { createAuthClient } from "better-auth/react";
import { magicLinkClient } from "better-auth/client/plugins";
import { config } from "./config";

/**
 * Better Auth client instance.
 * Connects to the backend auth API (a separate Better Auth server).
 * The magic-link plugin enables passwordless sign-in via emailed links.
 */
export const authClient = createAuthClient({
  baseURL: config.api.authUrl,
  plugins: [magicLinkClient()],
});

/**
 * Re-export auth client methods for convenience.
 */
export const { signIn, signUp, signOut, useSession, resetPassword } =
  authClient;
