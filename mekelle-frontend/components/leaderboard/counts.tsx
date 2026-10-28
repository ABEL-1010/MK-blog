import { Bookmark, Eye, FileText, MessageCircle, type LucideIcon } from "lucide-react";
import type { LeaderboardEntry } from "@/lib/api/leaderboard";
import { cn } from "@/lib/utils";

const compact = new Intl.NumberFormat("en", { notation: "compact" });

interface CountItem {
  icon: LucideIcon;
  label: string;
  value: number;
}

/**
 * The four activity counts of an entry. The score uses comments received and
 * points use comments written, so the comment count follows the active ranking.
 */
export function countItems(entry: LeaderboardEntry): CountItem[] {
  const statistical = entry.rankingMethod === "statistical";
  return [
    { icon: FileText, label: "Published articles", value: entry.articleCount },
    { icon: Eye, label: "Unique views", value: entry.viewCount },
    { icon: Bookmark, label: "Reading-list saves", value: entry.saveCount },
    {
      icon: MessageCircle,
      label: statistical ? "Comments received" : "Comments written",
      value: statistical ? entry.commentsReceived : entry.commentCount,
    },
  ];
}

/** Compact icon row, used inside the leaderboard row on wider screens. */
export function Counts({
  entry,
  className,
}: {
  entry: LeaderboardEntry;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 text-xs text-muted-foreground", className)}>
      {countItems(entry).map(({ icon: Icon, label, value }) => (
        <span
          key={label}
          className="inline-flex min-w-9 items-center gap-1 tabular-nums"
          title={`${label}: ${value}`}
        >
          <Icon className="size-3.5 shrink-0" aria-hidden />
          <span className="sr-only">{label}:</span>
          {compact.format(value)}
        </span>
      ))}
    </div>
  );
}

/** Labeled grid, used in the breakdown panel on phones where the row hides counts. */
export function CountsGrid({
  entry,
  className,
}: {
  entry: LeaderboardEntry;
  className?: string;
}) {
  return (
    <dl className={cn("grid grid-cols-2 gap-x-4 gap-y-2 text-xs", className)}>
      {countItems(entry).map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-2">
          <Icon className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="ml-auto font-semibold tabular-nums">{value.toLocaleString("en")}</dd>
        </div>
      ))}
    </dl>
  );
}
