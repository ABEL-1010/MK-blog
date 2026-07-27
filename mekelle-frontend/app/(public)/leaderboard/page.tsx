"use client";

import Link from "next/link";
import { FileText, MessageCircle, Trophy } from "lucide-react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { useLeaderboard } from "@/hooks/use-leaderboard";
import type { LeaderboardEntry } from "@/lib/api/leaderboard";
import { cn } from "@/lib/utils";

const MEDALS = ["🥇", "🥈", "🥉"];

export default function LeaderboardPage() {
  const { data: entries = [], isLoading, isError } = useLeaderboard();

  const top3 = entries.slice(0, 3);
  const rest = entries.slice(3);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      {/* Intro */}
      <div className="text-center">
        <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
          <Trophy className="size-3.5 text-primary" />
          Leaderboard
        </p>
        <h1 className="mt-6 text-balance font-serif text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.02em] text-foreground">
          Top contributors.
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-pretty text-lg leading-8 text-muted-foreground">
          Ranked by points — every published article earns 10, every comment 1.
          Write more, climb higher.
        </p>
      </div>

      {isLoading ? (
        <div className="mt-12 flex flex-col gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-muted" />
          ))}
        </div>
      ) : isError ? (
        <p className="mt-12 text-center text-sm text-destructive">
          Couldn&apos;t load the leaderboard. Is the API running?
        </p>
      ) : entries.length === 0 ? (
        <p className="mt-12 text-center text-muted-foreground">
          No rankings yet — be the first to publish and top the board.
        </p>
      ) : (
        <>
          {/* Podium (top 3) */}
          {top3.length > 0 && (
            <div className="mt-12 grid gap-4 sm:grid-cols-3">
              {top3.map((entry) => (
                <PodiumCard key={entry.id} entry={entry} />
              ))}
            </div>
          )}

          {/* The rest */}
          {rest.length > 0 && (
            <ul className="mt-4 flex flex-col divide-y divide-border rounded-xl border border-border">
              {rest.map((entry) => (
                <li key={entry.id}>
                  <RankRow entry={entry} />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  );
}

function PodiumCard({ entry }: { entry: LeaderboardEntry }) {
  return (
    <Link
      href={`/authors/${entry.id}`}
      className={cn(
        "group flex flex-col items-center rounded-2xl border bg-background p-5 text-center transition-colors",
        entry.rank === 1
          ? "border-primary/40 bg-primary/5"
          : "border-border hover:border-foreground/30",
      )}
    >
      <span className="text-2xl">{MEDALS[entry.rank - 1]}</span>
      <AuthorAvatar
        name={entry.name}
        image={entry.image}
        className="mt-2 size-14 text-lg"
      />
      <p className="mt-3 line-clamp-1 font-semibold group-hover:underline">
        {entry.name}
      </p>
      {entry.headline && (
        <p className="line-clamp-1 text-xs text-muted-foreground">{entry.headline}</p>
      )}
      <p className="mt-2 font-serif text-2xl font-semibold text-primary">
        {entry.points}
        <span className="ml-1 text-xs font-sans font-normal text-muted-foreground">
          pts
        </span>
      </p>
      <Counts entry={entry} className="mt-2 justify-center" />
    </Link>
  );
}

function RankRow({ entry }: { entry: LeaderboardEntry }) {
  return (
    <Link
      href={`/authors/${entry.id}`}
      className="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-muted/40"
    >
      <span className="w-6 shrink-0 text-center font-mono text-sm font-semibold tabular-nums text-muted-foreground">
        {entry.rank}
      </span>
      <AuthorAvatar name={entry.name} image={entry.image} className="size-9 text-sm" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{entry.name}</p>
        {entry.headline && (
          <p className="truncate text-xs text-muted-foreground">{entry.headline}</p>
        )}
      </div>
      <Counts entry={entry} className="hidden sm:flex" />
      <span className="w-14 shrink-0 text-right text-sm font-bold tabular-nums">
        {entry.points}
        <span className="ml-0.5 text-[0.65rem] font-normal text-muted-foreground">
          pts
        </span>
      </span>
    </Link>
  );
}

function Counts({
  entry,
  className,
}: {
  entry: LeaderboardEntry;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center gap-3 text-xs text-muted-foreground", className)}>
      <span className="inline-flex items-center gap-1" title="Published articles">
        <FileText className="size-3.5" />
        {entry.articleCount}
      </span>
      <span className="inline-flex items-center gap-1" title="Comments">
        <MessageCircle className="size-3.5" />
        {entry.commentCount}
      </span>
    </div>
  );
}
