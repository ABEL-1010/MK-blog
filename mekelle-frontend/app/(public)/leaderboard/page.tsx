"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronDown, Info, Trophy } from "lucide-react";
import { AuthorAvatar } from "@/components/author/author-avatar";
import { type BoardStats, computeBoardStats } from "@/components/leaderboard/board-stats";
import { Counts } from "@/components/leaderboard/counts";
import { RankingExplainer } from "@/components/leaderboard/ranking-explainer";
import { ScoreBreakdown } from "@/components/leaderboard/score-breakdown";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useLeaderboard, useLeaderboardMethodology } from "@/hooks/use-leaderboard";
import type {
  LeaderboardEntry,
  LeaderboardMethodology,
  RankingMethod,
} from "@/lib/api/leaderboard";
import { formatSigned } from "@/lib/stats";
import { cn } from "@/lib/utils";

// Used until the methodology endpoint answers, or if it fails.
const DEFAULT_ARTICLE_POINTS = 10;
const DEFAULT_COMMENT_POINTS = 1;

export default function LeaderboardPage() {
  const { data: entries = [], isLoading, isError } = useLeaderboard();
  const methodologyQuery = useLeaderboardMethodology();
  const methodology = methodologyQuery.data;
  const board = useMemo(() => computeBoardStats(entries), [entries]);

  // The backend ranks the whole board one way, so the first entry tells us
  // which. Before data arrives, assume the normal statistical mode.
  const method: RankingMethod = entries[0]?.rankingMethod ?? "statistical";
  const articlePoints = methodology?.fallback.articlePoints ?? DEFAULT_ARTICLE_POINTS;
  const commentPoints = methodology?.fallback.commentPoints ?? DEFAULT_COMMENT_POINTS;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
      {/* Intro */}
      <div className="flex flex-col items-center text-center">
        <p className="flex items-center justify-center gap-2.5 font-mono text-xs font-medium uppercase tracking-[0.28em] text-muted-foreground">
          <Trophy className="size-3.5 text-primary" />
          Leaderboard
        </p>
        <h1 className="mt-6 text-balance font-serif text-[clamp(2.25rem,5vw,3.5rem)] font-medium leading-[1.05] tracking-[-0.02em] text-foreground">
          Top contributors.
        </h1>
        <p className="mx-auto mt-5 max-w-[46ch] text-pretty text-lg leading-8 text-muted-foreground">
          {method === "statistical" ? (
            <>
              Ranked by a combined score of writing, reach, saves and discussion.
              A score of 0 is the average author.
            </>
          ) : (
            <>
              Ranked by points — every published article earns {articlePoints},
              every comment {commentPoints}. Write more, climb higher.
            </>
          )}
        </p>
        <RankingExplainer
          methodology={methodology}
          isLoading={methodologyQuery.isLoading}
          isError={methodologyQuery.isError}
        />
        {method === "points" && !isLoading && !isError && entries.length > 0 && (
          <p
            role="status"
            className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full border bg-muted/50 px-3.5 py-1.5 text-xs text-muted-foreground"
          >
            <Info className="size-3.5 shrink-0" />
            The statistical ranking is temporarily unavailable, so the board is
            showing points.
          </p>
        )}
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
        <TooltipProvider delayDuration={150}>
          <ul className="mt-12 flex flex-col gap-1">
            {entries.map((entry) => (
              <li key={entry.id}>
                <RankRow entry={entry} board={board} methodology={methodology} />
              </li>
            ))}
          </ul>
        </TooltipProvider>
      )}
    </div>
  );
}

function RankRow({
  entry,
  board,
  methodology,
}: {
  entry: LeaderboardEntry;
  board: BoardStats;
  methodology: LeaderboardMethodology | undefined;
}) {
  const [open, setOpen] = useState(false);
  const panelId = `breakdown-${entry.id}`;

  return (
    <>
      <div className="flex items-center rounded-lg transition-colors hover:bg-muted/40">
        {/* The link and the expand button are siblings, so expanding never navigates. */}
        <Link
          href={`/authors/${entry.id}`}
          className="flex min-w-0 flex-1 items-center gap-4 py-3 pl-4"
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
          <Score entry={entry} />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={`${open ? "Hide" : "Show"} score breakdown for ${entry.name}`}
          className="mx-1 inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:mr-2"
        >
          <ChevronDown
            className={cn("size-4 transition-transform", open && "rotate-180")}
            aria-hidden
          />
        </button>
      </div>
      {open && (
        <ScoreBreakdown id={panelId} entry={entry} board={board} methodology={methodology} />
      )}
    </>
  );
}

/** Main number: the score in standard deviations, with points underneath. */
function Score({ entry }: { entry: LeaderboardEntry }) {
  if (entry.rankingMethod === "points" || entry.score === null) {
    return (
      <span className="w-16 shrink-0 text-right text-sm font-bold tabular-nums">
        {entry.points}
        <span className="ml-0.5 text-[0.65rem] font-normal text-muted-foreground">
          pts
        </span>
      </span>
    );
  }

  return (
    <span
      className="flex w-16 shrink-0 flex-col items-end leading-tight"
      title={describeScore(entry.score)}
    >
      <span className="text-sm font-bold tabular-nums">
        {formatSigned(entry.score)}
        <span className="ml-0.5 text-[0.65rem] font-normal text-muted-foreground">
          σ
        </span>
      </span>
      <span className="text-[0.65rem] tabular-nums text-muted-foreground">
        {entry.points} pts
      </span>
    </span>
  );
}

function describeScore(score: number): string {
  const rounded = Math.round(score * 100) / 100;
  if (rounded === 0) return "About the same as the average author";
  const direction = rounded > 0 ? "above" : "below";
  return `${Math.abs(rounded).toFixed(2)} standard deviations ${direction} the average author`;
}
