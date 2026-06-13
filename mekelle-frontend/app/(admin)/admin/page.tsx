"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useArticles } from "@/hooks/use-articles";
import { useUsers } from "@/hooks/use-admin-users";
import { useCategories, useTags } from "@/hooks/use-taxonomy";

export default function AdminOverviewPage() {
  const { data: articles = [] } = useArticles();
  const { data: categories = [] } = useCategories();
  const { data: tags = [] } = useTags();
  const { data: users = [] } = useUsers();

  const published = articles.filter((a) => a.status === "PUBLISHED").length;

  const stats = [
    { label: "Articles", value: articles.length, hint: `${published} published` },
    { label: "Categories", value: categories.length },
    { label: "Tags", value: tags.length },
    { label: "Users", value: users.length },
  ];

  return (
    <div>
      <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
      <p className="mt-1 text-sm text-muted-foreground">A snapshot of your blog.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-semibold">{stat.value}</p>
              {stat.hint && <p className="mt-1 text-xs text-muted-foreground">{stat.hint}</p>}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
