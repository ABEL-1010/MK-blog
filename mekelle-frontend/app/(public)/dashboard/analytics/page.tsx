"use client";

import Link from "next/link";
import { ArticleAnalyticsDashboard } from "@/components/analytics/article-analytics-dashboard";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";

export default function WriterAnalyticsPage() {
  const { data: session, isPending } = useSession();
  const role = (session?.user as { role?: string } | undefined)?.role ?? "";
  const canView = role.includes("WRITER") || role.includes("ADMIN");

  if (isPending) {
    return <div className="mx-auto max-w-5xl px-4 py-20" />;
  }

  if (!session?.user) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Sign in to view analytics</h1>
        <Button asChild className="mt-6 rounded-full">
          <Link href="/auth/sign-in">Sign in</Link>
        </Button>
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Writer access required</h1>
        <p className="mt-2 text-muted-foreground">
          Article analytics are available to writers and admins.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <ArticleAnalyticsDashboard isAdmin={role.includes("ADMIN")} />
    </div>
  );
}
