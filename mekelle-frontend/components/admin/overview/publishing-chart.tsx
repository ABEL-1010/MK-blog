import { Sparkline } from "@/components/admin/sparkline";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function PublishingChart({
  series,
  total,
  weeks,
}: {
  series: number[];
  total: number;
  weeks: number;
}) {
  return (
    <Card className="h-full rounded-2xl">
      <CardHeader>
        <CardTitle>Publishing activity</CardTitle>
        <CardDescription>Articles published over the last {weeks} weeks</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-semibold tabular-nums">{total}</div>
        <p className="mb-6 text-xs text-muted-foreground">total published</p>
        <Sparkline data={series} area className="h-40 w-full text-primary" />
      </CardContent>
    </Card>
  );
}
