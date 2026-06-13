"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";

/**
 * Client-side role gate for the admin area. The backend independently enforces
 * `@Roles('ADMIN')` on every endpoint, so this is UX (no flash of admin UI),
 * not the security boundary.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "";
  const isAuthed = Boolean(session?.user);
  const isAdmin = role.includes("ADMIN");

  useEffect(() => {
    if (isPending) return;
    if (!isAuthed) {
      router.replace("/auth/sign-in");
    } else if (!isAdmin) {
      router.replace("/");
    }
  }, [isPending, isAuthed, isAdmin, router]);

  if (isPending || !isAuthed || !isAdmin) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-muted-foreground">
        Checking access…
      </div>
    );
  }

  return <>{children}</>;
}
