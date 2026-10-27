"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/page-header";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { useArticleAnalytics } from "@/hooks/use-analytics";
import { useAuthors } from "@/hooks/use-authors";
import { useCategories, useTags } from "@/hooks/use-taxonomy";
export function ArticleAnalyticsDashboard({ isAdmin }: { isAdmin: boolean }) {
  const [period, setPeriod] = useState<"week" | "month">("week");
  const [categoryId, setCategoryId] = useState("all");
  const [tagId, setTagId] = useState("all");
  const [authorId, setAuthorId] = useState("all");
  const [articleId, setArticleId] = useState("all");
  const [publishedFrom, setPublishedFrom] = useState("");
  const [publishedTo, setPublishedTo] = useState("");
  const query = useMemo(
    () => ({
      period,
      ...(categoryId !== "all" ? { categoryId } : {}),
      ...(tagId !== "all" ? { tagId } : {}),
      ...(isAdmin && authorId !== "all" ? { authorId } : {}),
      ...(publishedFrom ? { publishedFrom } : {}),
      ...(publishedTo ? { publishedTo } : {}),
    }),
    [period, categoryId, tagId, authorId, publishedFrom, publishedTo, isAdmin],
  );
  const { data, isLoading, isError } = useArticleAnalytics(query);
  const { data: categories = [] } = useCategories();
  const { data: tags = [] } = useTags();
  const { data: authors = [] } = useAuthors();

  const selectedArticle = data?.articles.find((article) => article.id === articleId);
  const activeArticleId = selectedArticle ? articleId : "all";
  const timeline = selectedArticle?.buckets ?? data?.buckets ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Article analytics"
        description="Unique first-time views, reading-list saves, and comments over time."
      />

      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle>Report filters</CardTitle>
          <CardDescription>
            Includes the current partial week or month and the preceding 11 periods. Views count
            once per article and account, or once per article and anonymous browser. Your own views
            count. Anonymous browser views are not linked to an account if the reader later signs
            in. Weeks start Monday (UTC). Tracking starts with this release; older aggregate totals
            could not be deduplicated.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Select value={period} onValueChange={(value) => setPeriod(value as "week" | "month")}>
            <SelectTrigger aria-label="Period" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">By week</SelectItem>
              <SelectItem value="month">By month</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger aria-label="Category" className="w-48">
              <SelectValue placeholder="All categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All categories</SelectItem>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={tagId} onValueChange={setTagId}>
            <SelectTrigger aria-label="Tag" className="w-48">
              <SelectValue placeholder="All tags" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All tags</SelectItem>
              {tags.map((tag) => (
                <SelectItem key={tag.id} value={tag.id}>
                  {tag.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {isAdmin && (
            <Select value={authorId} onValueChange={setAuthorId}>
              <SelectTrigger aria-label="Author" className="w-48">
                <SelectValue placeholder="All writers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All writers</SelectItem>
                {authors.map((author) => (
                  <SelectItem key={author.id} value={author.id}>
                    {author.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          <label className="grid gap-1 text-xs text-muted-foreground">
            Published from
            <Input
              aria-label="Published from"
              type="date"
              value={publishedFrom}
              max={publishedTo || undefined}
              onChange={(event) => {
                const value = event.target.value;
                setPublishedFrom(value);
                if (publishedTo && value > publishedTo) setPublishedTo(value);
              }}
              className="w-44"
            />
          </label>
          <label className="grid gap-1 text-xs text-muted-foreground">
            Published to
            <Input
              aria-label="Published to"
              type="date"
              value={publishedTo}
              min={publishedFrom || undefined}
              onChange={(event) => {
                const value = event.target.value;
                setPublishedTo(value);
                if (publishedFrom && value < publishedFrom) setPublishedFrom(value);
              }}
              className="w-44"
            />
          </label>
        </CardContent>
      </Card>

      {isError ? (
        <p role="alert" className="text-sm text-destructive">
          Couldn&apos;t load analytics. Please check your access and try again.
        </p>
      ) : isLoading || !data ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <MetricCard label="Unique first-time views" value={data.totals.views} />
            <MetricCard label="Reading-list saves" value={data.totals.saves} />
            <MetricCard label="Comments" value={data.totals.comments} />
          </div>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>{selectedArticle ? selectedArticle.title : "Activity by period"}</CardTitle>
              <CardDescription>
                {selectedArticle
                  ? "Counts for this article in each selected period."
                  : isAdmin
                    ? "Site-wide counts for each selected period."
                    : "Counts across your published articles for each selected period."}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select value={activeArticleId} onValueChange={setArticleId}>
                <SelectTrigger aria-label="Article" className="w-full max-w-sm">
                  <SelectValue placeholder="All articles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All articles</SelectItem>
                  {data.articles.map((article) => (
                    <SelectItem key={article.id} value={article.id}>
                      {article.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>{period === "week" ? "Week starting" : "Month"}</TableHead>
                      <TableHead className="text-right">Unique views</TableHead>
                      <TableHead className="text-right">Saves</TableHead>
                      <TableHead className="text-right">Comments</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {timeline.map((bucket) => (
                      <TableRow key={bucket.start}>
                        <TableCell>{formatPeriod(bucket.start, period)}</TableCell>
                        <TableCell className="text-right tabular-nums">{bucket.views}</TableCell>
                        <TableCell className="text-right tabular-nums">{bucket.saves}</TableCell>
                        <TableCell className="text-right tabular-nums">{bucket.comments}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-2xl">
            <CardHeader>
              <CardTitle>Per-article rates</CardTitle>
              <CardDescription>
                Rates use counts from the selected 12-period window. They are descriptive ratios,
                not probabilities or causal effects.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Article</TableHead>
                      {isAdmin && <TableHead>Author</TableHead>}
                      <TableHead className="text-right">Unique views</TableHead>
                      <TableHead className="text-right">Saves</TableHead>
                      <TableHead className="text-right">Saves / view</TableHead>
                      <TableHead className="text-right">Comments</TableHead>
                      <TableHead className="text-right">Comments / view</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.articles.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={isAdmin ? 7 : 6} className="py-8 text-center">
                          No published articles match these filters.
                        </TableCell>
                      </TableRow>
                    ) : (
                      data.articles.map((article) => (
                        <TableRow key={article.id}>
                          <TableCell className="max-w-xs">
                            <Link
                              className="font-medium hover:underline"
                              href={`/articles/${article.slug}`}
                            >
                              {article.title}
                            </Link>
                          </TableCell>
                          {isAdmin && <TableCell>{article.authorName}</TableCell>}
                          <TableCell className="text-right tabular-nums">
                            {article.totals.views}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {article.totals.saves}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRate(article.totals.savesPerView)}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {article.totals.comments}
                          </TableCell>
                          <TableCell className="text-right tabular-nums">
                            {formatRate(article.totals.commentsPerView)}
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                Saves use existing reading-list creation times; comments include replies and use
                their creation times. Old deleted comments are not recoverable. The rate can exceed
                100% because these existing actions are not linked to an individual view.
              </p>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="rounded-2xl">
      <CardContent className="p-5">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-semibold tabular-nums">{value.toLocaleString()}</p>
      </CardContent>
    </Card>
  );
}

function formatRate(value: number | null): string {
  return value === null ? "—" : `${(value * 100).toFixed(1)}%`;
}

function formatPeriod(value: string, period: "week" | "month"): string {
  const date = new Date(`${value}T00:00:00.000Z`);
  return period === "week"
    ? `Week of ${date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })}`
    : date.toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
        timeZone: "UTC",
      });
}
