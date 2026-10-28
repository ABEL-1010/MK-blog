"use client";

import { useId, type ReactNode } from "react";
import { Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import type {
  LeaderboardEntry,
  LeaderboardMethodology,
  LeaderboardMetricKey,
} from "@/lib/api/leaderboard";
import { formatPercent, formatSigned, wilsonInterval } from "@/lib/stats";
import { cn } from "@/lib/utils";
import {
  type BoardStats,
  FALLBACK_METRIC_LABELS,
  METRIC_ORDER,
  flatReason,
} from "./board-stats";
import { CountsGrid } from "./counts";

interface Props {
  id: string;
  entry: LeaderboardEntry;
  board: BoardStats;
  methodology: LeaderboardMethodology | undefined;
}

/** Expanded panel under a leaderboard row: counts on phones, then the score breakdown. */
export function ScoreBreakdown({ id, entry, board, methodology }: Props) {
  return (
    <div
      id={id}
      className="mx-2 mb-3 rounded-xl border bg-card px-4 py-4 text-card-foreground sm:mx-4 sm:px-5"
    >
      {/* The row hides its counts below the sm breakpoint, so show them here. */}
      <CountsGrid entry={entry} className="mb-4 border-b pb-4 sm:hidden" />

      {entry.rankingMethod === "statistical" && entry.zScores && entry.score !== null ? (
        <div className="flex flex-col gap-6">
          <ZScoreChart
            zScores={entry.zScores}
            score={entry.score}
            board={board}
            methodology={methodology}
          />
          <SaveRateInterval entry={entry} confidence={methodology?.confidence ?? 0.95} />
        </div>
      ) : (
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <Info className="mt-px size-3.5 shrink-0" aria-hidden />
          The score breakdown is unavailable while the statistical ranking is down.
          This board is ranked by points.
        </p>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Diverging bar chart of the four z-scores
// ---------------------------------------------------------------------------

function ZScoreChart({
  zScores,
  score,
  board,
  methodology,
}: {
  zScores: Record<LeaderboardMetricKey, number>;
  score: number;
  board: BoardStats;
  methodology: LeaderboardMethodology | undefined;
}) {
  const metricInfo = (key: LeaderboardMetricKey) =>
    methodology?.metrics.find((m) => m.key === key);
  const titleId = useId();
  const flatKeys = METRIC_ORDER.filter((key) => board.flat[key]);
  const activeKeys = METRIC_ORDER.filter((key) => !board.flat[key]);

  return (
    <section aria-labelledby={titleId}>
      <div className="mb-3 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3">
        <h3
          id={titleId}
          className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground"
        >
          Score breakdown
        </h3>
        <p className="text-xs text-muted-foreground">
          z-score: standard deviations from the average author
        </p>
      </div>

      <ul className="flex flex-col gap-2.5">
        {METRIC_ORDER.map((key) => {
          const info = metricInfo(key);
          const label = info?.label ?? FALLBACK_METRIC_LABELS[key];
          return (
            <ZScoreRow
              key={key}
              label={label}
              weight={info?.weight}
              z={zScores[key]}
              domain={board.domain}
              flat={board.flat[key]}
            />
          );
        })}
      </ul>

      <ZAxis domain={board.domain} />

      <p className="mt-3 text-xs text-muted-foreground">
        Score = Σ weight × z-score ={" "}
        <span className="font-semibold text-foreground tabular-nums">{formatSigned(score)}σ</span>
      </p>

      {flatKeys.length > 0 && (
        <div className="mt-3 rounded-lg bg-muted/60 px-3 py-2.5 text-xs leading-5 text-muted-foreground">
          <p className="flex items-start gap-2">
            <Info className="mt-0.5 size-3.5 shrink-0" aria-hidden />
            <span>
              {flatKeys.length === METRIC_ORDER.length
                ? "No metric varies between authors yet, so every score is 0."
                : `${joinLabels(flatKeys, methodology)} ${flatKeys.length === 1 ? "has" : "have"} no spread yet, so ${flatKeys.length === 1 ? "it does" : "they do"} not affect the ranking. Right now the order comes only from ${joinLabels(activeKeys, methodology).toLowerCase()}.`}
            </span>
          </p>
          <ul className="mt-1.5 flex flex-col gap-1 pl-5.5">
            {flatKeys.map((key) => (
              <li key={key}>
                <span className="font-medium text-foreground">{labelOf(key, methodology)}:</span>{" "}
                {flatReason(key, board)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function ZScoreRow({
  label,
  weight,
  z,
  domain,
  flat,
}: {
  label: string;
  weight: number | undefined;
  z: number;
  domain: number;
  flat: boolean;
}) {
  // Bars grow from the centre line; each half of the track spans [0, domain].
  const width = Math.min(Math.abs(z) / domain, 1) * 50;
  const positive = z > 0;
  const contribution = weight !== undefined ? weight * z : undefined;
  const description =
    `${label}: z = ${formatSigned(z)}` +
    (weight !== undefined
      ? `, weight ${Math.round(weight * 100)}%, adds ${formatSigned(contribution!)} to the score`
      : "");

  return (
    <li className="grid grid-cols-[minmax(0,7.5rem)_1fr_3.25rem] items-center gap-3 sm:grid-cols-[9rem_1fr_3.5rem]">
      <span className="min-w-0 text-xs leading-tight">
        <span className="block truncate font-medium">{label}</span>
        {weight !== undefined && (
          <span className="text-[0.65rem] text-muted-foreground">
            weight {Math.round(weight * 100)}%
          </span>
        )}
      </span>

      <Tooltip>
        <TooltipTrigger asChild>
          {/* The whole track is the hover target, not just the thin bar. */}
          <span
            role="img"
            aria-label={flat ? `${label}: no spread yet` : description}
            className="relative block h-6 cursor-default"
          >
            <span className="absolute inset-y-0 left-1/2 w-px bg-chart-baseline" aria-hidden />
            {flat ? (
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="rounded bg-card px-1.5 text-[0.65rem] italic text-muted-foreground">
                  no spread yet
                </span>
              </span>
            ) : (
              width > 0 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-1/2 h-2.5 -translate-y-1/2",
                    positive
                      ? "left-1/2 rounded-r-[4px] bg-chart-positive"
                      : "right-1/2 rounded-l-[4px] bg-chart-negative",
                  )}
                  style={{ width: `${width}%` }}
                />
              )
            )}
          </span>
        </TooltipTrigger>
        <TooltipContent side="top">
          {flat ? `${label}: every author has the same value` : description}
        </TooltipContent>
      </Tooltip>

      <span className="text-right text-xs font-semibold tabular-nums">
        {flat ? <span className="font-normal text-muted-foreground">—</span> : formatSigned(z)}
      </span>
    </li>
  );
}

/** Axis under the bars: the shared scale and which side is which. */
function ZAxis({ domain }: { domain: number }) {
  return (
    <div
      aria-hidden
      className="mt-1.5 grid grid-cols-[minmax(0,7.5rem)_1fr_3.25rem] gap-3 sm:grid-cols-[9rem_1fr_3.5rem]"
    >
      <span />
      <span className="relative flex justify-between text-[0.65rem] text-muted-foreground tabular-nums">
        <span>{formatSigned(-domain, 1)}</span>
        <span className="absolute left-1/2 -translate-x-1/2">0 average</span>
        <span>{formatSigned(domain, 1)}</span>
      </span>
      <span />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Save rate with its Wilson interval
// ---------------------------------------------------------------------------

function SaveRateInterval({
  entry,
  confidence,
}: {
  entry: LeaderboardEntry;
  confidence: number;
}) {
  const percent = Math.round(confidence * 100);
  const interval = wilsonInterval(entry.saveCount, entry.viewCount, confidence);
  // The ranking's own lower bound wins if present; the frontend formula matches it.
  const lower = entry.saveRateLower ?? interval?.lower ?? 0;
  const capped = entry.saveCount > entry.viewCount;

  return (
    <section>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h3 className="font-mono text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
          Save rate
        </h3>
        {interval && (
          <p className="text-xs text-muted-foreground">{percent}% Wilson interval</p>
        )}
      </div>

      {!interval ? (
        <p className="text-xs text-muted-foreground">
          No views recorded yet, so there is no save rate to estimate.
          {entry.saveCount > 0 &&
            ` The ${entry.saveCount} ${entry.saveCount === 1 ? "save" : "saves"} will count once views come in.`}
        </p>
      ) : (
        <>
          <div
            role="img"
            aria-label={`Save rate ${formatPercent(interval.estimate)}, ${percent}% interval from ${formatPercent(interval.lower)} to ${formatPercent(interval.upper)}. The ranking uses the lower end, ${formatPercent(lower)}.`}
            className="relative h-6"
          >
            {/* 0–100% track */}
            <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-chart-baseline" aria-hidden />
            {/* Interval */}
            <span
              aria-hidden
              className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full bg-chart-positive/30"
              style={{
                left: `${interval.lower * 100}%`,
                width: `max(2px, ${(interval.upper - interval.lower) * 100}%)`,
              }}
            />
            {/* Lower bound, used by the ranking */}
            <span
              aria-hidden
              className="absolute top-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-chart-positive"
              style={{ left: `${lower * 100}%` }}
            />
            {/* Observed rate */}
            <span
              aria-hidden
              className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground ring-2 ring-card"
              style={{ left: `${interval.estimate * 100}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[0.65rem] text-muted-foreground tabular-nums" aria-hidden>
            <span>0%</span>
            <span>100%</span>
          </div>

          <dl className="mt-2 grid grid-cols-3 gap-3 text-xs">
            <Stat
              label="Observed"
              value={formatPercent(interval.estimate)}
              detail={`${Math.min(entry.saveCount, entry.viewCount)} of ${entry.viewCount} views`}
              marker={<span className="size-2 rounded-full bg-foreground" />}
            />
            <Stat
              label={`${percent}% interval`}
              value={`${formatPercent(interval.lower)}–${formatPercent(interval.upper)}`}
              detail="where the true rate likely is"
              marker={<span className="h-2 w-3 rounded-full bg-chart-positive/30" />}
            />
            <Stat
              label="Used for ranking"
              value={formatPercent(lower)}
              detail="the cautious lower end"
              marker={<span className="h-3 w-0.5 rounded-full bg-chart-positive" />}
            />
          </dl>

          {capped && (
            <p className="mt-2 text-xs text-muted-foreground">
              This author has more saves ({entry.saveCount}) than recorded views, so saves are
              counted up to the number of views.
            </p>
          )}
        </>
      )}
    </section>
  );
}

function Stat({
  label,
  value,
  detail,
  marker,
}: {
  label: string;
  value: string;
  detail: string;
  marker: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <dt className="flex items-start gap-1.5 text-muted-foreground">
        <span className="flex h-4 w-3 shrink-0 items-center justify-center" aria-hidden>
          {marker}
        </span>
        <span className="leading-tight">{label}</span>
      </dt>
      <dd className="mt-0.5 font-semibold tabular-nums">{value}</dd>
      <dd className="text-[0.65rem] leading-tight text-muted-foreground">{detail}</dd>
    </div>
  );
}

function labelOf(key: LeaderboardMetricKey, methodology: LeaderboardMethodology | undefined) {
  return methodology?.metrics.find((m) => m.key === key)?.label ?? FALLBACK_METRIC_LABELS[key];
}

/** "Reach, save rate and discussion" */
function joinLabels(keys: LeaderboardMetricKey[], methodology: LeaderboardMethodology | undefined) {
  const labels = keys.map((key, i) => {
    const label = labelOf(key, methodology);
    return i === 0 ? label : label.toLowerCase();
  });
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
}
