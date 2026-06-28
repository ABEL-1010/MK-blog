"use client";

import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import { PublishingChart } from "@/components/admin/overview/publishing-chart";
import { RecentWriters } from "@/components/admin/overview/recent-writers";
import { StatCard } from "@/components/admin/overview/stat-card";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useArticles } from "@/hooks/use-articles";
import { useUsers } from "@/hooks/use-admin-users";
import { useCategories, useTags } from "@/hooks/use-taxonomy";
import type { ContentStatus } from "@/lib/api/types";
import { formatDate } from "@/lib/format";

const STAT_WEEKS = 8;
const CHART_WEEKS = 12;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Sum `value` into weekly buckets (oldest → newest) over the last `weeks`. */
function weeklySeries(items: { time: number; value: number }[], weeks: number): number[] {
  const now = Date.now();
  const buckets = new Array<number>(weeks).fill(0);
  for (const { time, value } of items) {
    const weeksAgo = Math.floor((now - time) / WEEK_MS);
    if (weeksAgo >= 0 && weeksAgo < weeks) buckets[weeks - 1 - weeksAgo] += value;
  }
  return buckets;
}

function cumulative(arr: number[]): number[] {
  let sum = 0;
  return arr.map((v) => (sum += v));
}

const statusVariant: Record<ContentStatus, "default" | "secondary" | "outline"> = {
  PUBLISHED: "default",
  DRAFT: "secondary",
  ARCHIVED: "outline",
};

export default function AdminOverviewPage() {
  const { data: articles = [] } = useArticles();
  const { data: users = [] } = useUsers();
  const { data: categories = [] } = useCategories();
  const { data: tags = [] } = useTags();

  const published = articles.filter((a) => a.status === "PUBLISHED");
  const totalViews = articles.reduce((sum, a) => sum + a.viewCount, 0);
  const writers = users.filter((u) => u.role.includes("WRITER") || u.role.includes("ADMIN")).length;

  const ms = (iso: string) => new Date(iso).getTime();

  const articleTrend = cumulative(
    weeklySeries(articles.map((a) => ({ time: ms(a.createdAt), value: 1 })), STAT_WEEKS),
  );
  const viewsTrend = cumulative(
    weeklySeries(
      published.map((a) => ({ time: ms(a.publishedAt ?? a.createdAt), value: a.viewCount })),
      STAT_WEEKS,
    ),
  );
  const usersTrend = cumulative(
    weeklySeries(users.map((u) => ({ time: ms(u.createdAt), value: 1 })), STAT_WEEKS),
  );
  const categoryTrend = cumulative(
    weeklySeries(categories.map((c) => ({ time: ms(c.createdAt), value: 1 })), STAT_WEEKS),
  );

  const publishingSeries = weeklySeries(
    published.map((a) => ({ time: ms(a.publishedAt ?? a.createdAt), value: 1 })),
    CHART_WEEKS,
  );

  const recentArticles = [...articles]
    .sort((a, b) => ms(b.createdAt) - ms(a.createdAt))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Overview"
        description="A live snapshot of articles, readership, and your writing community."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Articles"
          value={articles.length}
          hint={`${published.length} published`}
          trend={articleTrend}
        />
        <StatCard
          label="Total views"
          value={totalViews.toLocaleString()}
          hint="across all articles"
          trend={viewsTrend}
        />
        <StatCard
          label="Users"
          value={users.length}
          hint={`${writers} writers`}
          trend={usersTrend}
        />
        <StatCard
          label="Categories"
          value={categories.length}
          hint={`${tags.length} tags`}
          trend={categoryTrend}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PublishingChart series={publishingSeries} total={published.length} weeks={CHART_WEEKS} />
        </div>
        <RecentWriters users={users.slice(0, 6)} />
      </div>

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Recent articles</CardTitle>
          <CardDescription>The latest posts across the blog</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Author</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentArticles.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-8 text-center text-muted-foreground">
                    No articles yet.
                  </TableCell>
                </TableRow>
              ) : (
                recentArticles.map((article) => (
                  <TableRow key={article.id}>
                    <TableCell className="max-w-xs">
                      <Link href={`/articles/${article.slug}`} className="font-medium hover:underline">
                        {article.title}
                      </Link>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {article.author.name}
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusVariant[article.status]}>
                        {article.status.toLowerCase()}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{article.viewCount}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {formatDate(article.publishedAt ?? article.createdAt)}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
