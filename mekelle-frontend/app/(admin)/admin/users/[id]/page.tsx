"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUser } from "@/hooks/use-admin-users";
import type { ContentStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

const statusVariant: Record<ContentStatus, "default" | "secondary" | "outline"> = {
  PUBLISHED: "default",
  DRAFT: "secondary",
  ARCHIVED: "outline",
};

function roleVariant(role: string): "default" | "secondary" | "outline" {
  if (role.includes("ADMIN")) return "default";
  if (role.includes("WRITER")) return "secondary";
  return "outline";
}

export default function AdminUserDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: user, isLoading, isError } = useUser(id);

  if (isLoading) {
    return <div className="h-40 animate-pulse rounded-xl bg-muted" />;
  }

  if (isError || !user) {
    return (
      <div className="py-20 text-center">
        <h1 className="text-xl font-semibold">User not found</h1>
        <Link href="/admin/users" className="mt-4 inline-block text-sm text-primary hover:underline">
          ← Back to users
        </Link>
      </div>
    );
  }

  const stats = [
    { label: "Articles", value: user.articleCount },
    { label: "Published", value: user.publishedCount },
    { label: "Drafts", value: user.draftCount },
    { label: "Total views", value: user.totalViews },
    { label: "Reviews", value: user.reviewCount },
    { label: "Saved", value: user.readingListCount },
    { label: "Events", value: user.eventCount },
  ];

  const maxCategory = Math.max(1, ...user.byCategory.map((c) => c.count));

  return (
    <div className="flex flex-col gap-8">
      <Link
        href="/admin/users"
        className="inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to users
      </Link>

      {/* Profile header */}
      <div className="flex flex-col gap-5 rounded-xl border border-border p-6 sm:flex-row sm:items-center">
        <AuthorAvatar name={user.name} image={user.image} className="size-20 text-2xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-semibold tracking-tight">{user.name}</h1>
            <Badge variant={roleVariant(user.role)}>{user.role}</Badge>
            {user.banned && <Badge variant="outline" className="text-destructive">Banned</Badge>}
            {!user.emailVerified && (
              <Badge variant="outline" className="text-muted-foreground">Unverified</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted-foreground">{user.email}</p>
          {user.headline && <p className="mt-2 text-sm">{user.headline}</p>}
          {user.bio && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{user.bio}</p>}
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            {user.username && <span>@{user.username}</span>}
            {user.location && <span>{user.location}</span>}
            {user.website && (
              <a href={user.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                Website
              </a>
            )}
            <span>Joined {formatDate(user.createdAt)}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-semibold tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr]">
        {/* Articles per category */}
        <section>
          <h2 className="mb-4 text-lg font-semibold tracking-tight">Articles by category</h2>
          {user.byCategory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No articles yet.</p>
          ) : (
            <ul className="flex flex-col gap-3">
              {user.byCategory.map((row) => (
                <li key={row.category}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="font-medium">{row.category}</span>
                    <span className="tabular-nums text-muted-foreground">{row.count}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{ width: `${(row.count / maxCategory) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Recent articles */}
        <section>
          <h2 className="mb-4 text-lg font-semibold tracking-tight">Recent articles</h2>
          <div className="rounded-xl border border-border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Title</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Views</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {user.recentArticles.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="py-8 text-center text-muted-foreground">
                      No articles yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  user.recentArticles.map((article) => (
                    <TableRow key={article.id}>
                      <TableCell>
                        <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                          {article.title}
                        </Link>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {article.category?.name ?? "—"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusVariant[article.status]}>
                          {article.status.toLowerCase()}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{article.viewCount}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </section>
      </div>
    </div>
  );
}
