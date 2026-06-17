"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { ArticleCard } from "@/components/article/article-card";
import { Paginator } from "@/components/common/paginator";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useArticles } from "@/hooks/use-articles";
import { useCategories } from "@/hooks/use-taxonomy";
import type { Article } from "@/lib/api/types";

type TypeFilter = "all" | "featured" | "editorial";
type SortKey = "latest" | "popular" | "oldest";

function publishedTime(article: Article) {
  return new Date(article.publishedAt ?? article.createdAt).getTime();
}

export default function ArticlesPage() {
  return (
    <Suspense fallback={null}>
      <ArticlesBrowser />
    </Suspense>
  );
}

function ArticlesBrowser() {
  const initialType = useSearchParams().get("type");
  const { data, isLoading, isError } = useArticles();
  const { data: categories = [] } = useCategories();

  const [query, setQuery] = useState("");
  const [type, setType] = useState<TypeFilter>(
    initialType === "featured" || initialType === "editorial" ? initialType : "all",
  );
  const [categoryId, setCategoryId] = useState("all");
  const [sort, setSort] = useState<SortKey>("latest");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);

  const articles = useMemo(() => {
    let list = (data ?? []).filter((a) => a.status === "PUBLISHED");

    if (type === "featured") list = list.filter((a) => a.featured);
    if (type === "editorial") list = list.filter((a) => a.editorial);
    if (categoryId !== "all") list = list.filter((a) => a.categoryId === categoryId);

    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          (a.excerpt?.toLowerCase().includes(q) ?? false),
      );
    }

    return [...list].sort((a, b) => {
      if (sort === "popular") return b.viewCount - a.viewCount;
      if (sort === "oldest") return publishedTime(a) - publishedTime(b);
      return publishedTime(b) - publishedTime(a);
    });
  }, [data, type, categoryId, query, sort]);

  // Back to page 1 whenever the filters/search/page-size change.
  useEffect(() => {
    setPage(1);
  }, [query, type, categoryId, sort, pageSize]);

  const pageCount = Math.max(1, Math.ceil(articles.length / pageSize));
  const paged = articles.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      {/* Centered search + filters */}
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Articles</h1>
        <p className="mt-2 text-muted-foreground">Search and explore everything published.</p>

        <div className="relative mt-6">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles…"
            className="h-11 rounded-full pl-11"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <Select value={type} onValueChange={(v) => setType(v as TypeFilter)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All types</SelectItem>
              <SelectItem value="featured">Featured</SelectItem>
              <SelectItem value="editorial">Editorial</SelectItem>
            </SelectContent>
          </Select>

          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger className="w-44">
              <SelectValue placeholder="Category" />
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

          <Select value={sort} onValueChange={(v) => setSort(v as SortKey)}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="latest">Latest</SelectItem>
              <SelectItem value="popular">Most viewed</SelectItem>
              <SelectItem value="oldest">Oldest</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      {isLoading ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="text-center text-sm text-destructive">
          Couldn&apos;t load articles. Is the API running?
        </p>
      ) : articles.length === 0 ? (
        <p className="text-center text-muted-foreground">No articles match your filters.</p>
      ) : (
        <>
          <p className="mb-6 text-center text-sm text-muted-foreground">
            {articles.length} {articles.length === 1 ? "article" : "articles"}
          </p>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {paged.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
          <Paginator
            page={page}
            pageCount={pageCount}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </>
      )}
    </div>
  );
}
