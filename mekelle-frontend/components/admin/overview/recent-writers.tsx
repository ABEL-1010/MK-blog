import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { AdminUser } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

export function RecentWriters({ users }: { users: AdminUser[] }) {
  return (
    <Card className="h-full rounded-2xl">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent writers</CardTitle>
            <CardDescription>Newest members</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/admin/users">
              View all
              <ArrowUpRight className="size-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-1">
        {users.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">No users yet.</p>
        ) : (
          users.map((user) => (
            <Link
              key={user.id}
              href={`/admin/users/${user.id}`}
              className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-muted/50"
            >
              <AuthorAvatar name={user.name} image={user.image} className="size-9 text-xs" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {user.articleCount} {user.articleCount === 1 ? "article" : "articles"} · joined{" "}
                  {formatDate(user.createdAt)}
                </p>
              </div>
              <Badge variant="secondary">{user.role}</Badge>
            </Link>
          ))
        )}
      </CardContent>
    </Card>
  );
}
