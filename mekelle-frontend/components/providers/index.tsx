"use client"

import * as React from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { AuthUIProvider } from "@daveyplate/better-auth-ui"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { toast as sonnerToast } from "sonner"

import { queryClient } from "@/lib/query-client"
import { authClient } from "@/lib/auth-client"
import { config } from "@/lib/config"
import { ThemeProvider } from "./theme-provider"
import { Toaster } from "@/components/ui/sonner"

function renderAuthToast({
  variant = "default",
  message,
}: {
  variant?: "default" | "success" | "error" | "info" | "warning"
  message?: string
}) {
  const content = message?.trim() || "Request failed. Please try again."

  if (variant === "success") return sonnerToast.success(content)
  if (variant === "error") return sonnerToast.error(content)
  if (variant === "info") return sonnerToast.info(content)
  if (variant === "warning") return sonnerToast.warning(content)

  return sonnerToast(content)
}

/**
 * Global client providers.
 *
 * Order (outer → inner):
 *   QueryClientProvider (TanStack Query cache)
 *   → ThemeProvider (next-themes, owns light/dark)
 *   → AuthUIProvider (Better Auth UI — required ancestor for <AuthView>)
 * A themed sonner <Toaster/> sits alongside for auth/app notifications.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter()

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthUIProvider
          authClient={authClient}
          baseURL={config.app.baseUrl}
          navigate={router.push}
          replace={router.replace}
          redirectTo="/"
          credentials={{
            forgotPassword: true,
            rememberMe: true,
          }}
          // Sign-up collects only email + password. The display name is
          // assigned server-side (Reddit-style, see the user.create.before hook
          // in the backend's auth.ts), so we drop the name field entirely. The
          // UI still submits an empty `name`, which the server's `z.string()`
          // schema accepts and our hook overwrites.
          signUp={{ fields: [] }}
          nameRequired={false}
          magicLink
          social={{ providers: ["google"] }}
          toast={renderAuthToast}
          onSessionChange={() => {
            // Clear router cache so protected routes re-evaluate the session.
            router.refresh()
          }}
          Link={Link}
        >
          {children}
        </AuthUIProvider>
        <Toaster closeButton richColors position="top-right" />
      </ThemeProvider>
    </QueryClientProvider>
  )
}
