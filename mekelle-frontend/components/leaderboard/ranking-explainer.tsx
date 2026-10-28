"use client";

import type { ReactNode } from "react";
import { Sigma } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { LeaderboardMethodology } from "@/lib/api/leaderboard";
import { formatPercent, wilsonInterval } from "@/lib/stats";
import { cn } from "@/lib/utils";

interface Props {
  methodology: LeaderboardMethodology | undefined;
  isLoading: boolean;
  isError: boolean;
}

/** "How the ranking works" button and dialog. All numbers come from the methodology endpoint. */
export function RankingExplainer({ methodology, isLoading, isError }: Props) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className="mx-auto mt-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Sigma className="size-4" aria-hidden />
          How the ranking works
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl font-medium">How the ranking works</DialogTitle>
          <DialogDescription>
            {methodology
              ? `${methodology.eligibility}. Each author gets one score that combines four measures, so no single number decides the board.`
              : "The score combines four measures, so no single number decides the board."}
          </DialogDescription>
        </DialogHeader>

        {methodology ? (
          <Explanation methodology={methodology} />
        ) : (
          <p className="text-sm text-muted-foreground">
            {isLoading
              ? "Loading the method…"
              : isError
                ? "The method could not be loaded. Is the API running?"
                : null}
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Explanation({ methodology }: { methodology: LeaderboardMethodology }) {
  const percent = Math.round(methodology.confidence * 100);

  return (
    <div className="flex flex-col gap-6 text-sm leading-6">
      <Formula>{methodology.formula}</Formula>

      <section>
        <SectionTitle>The four measures</SectionTitle>
        <ul className="flex flex-col gap-3">
          {methodology.metrics.map((metric) => (
            <li key={metric.key} className="rounded-lg border px-3 py-2.5">
              <div className="flex items-center justify-between gap-3">
                <span className="font-medium">{metric.label}</span>
                <Badge variant="secondary" className="tabular-nums">
                  weight {Math.round(metric.weight * 100)}%
                </Badge>
              </div>
              <code className="mt-1 block font-mono text-xs text-muted-foreground">
                {metric.transform}
              </code>
              <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{metric.description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <SectionTitle>Step by step</SectionTitle>
        <ol className="flex flex-col gap-4">
          {methodology.steps.map((step, index) => (
            <li key={step.title} className="grid grid-cols-[1.5rem_1fr] gap-x-2">
              <span className="font-mono text-xs leading-6 text-muted-foreground tabular-nums">
                {index + 1}.
              </span>
              <div>
                <p className="font-medium">{step.title}</p>
                <Formula className="mt-1">{step.formula}</Formula>
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{step.description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <WorkedExample confidence={methodology.confidence} percent={percent} />

      <section>
        <SectionTitle>If the statistics service is down</SectionTitle>
        <Formula>{methodology.fallback.formula}</Formula>
        <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
          {methodology.fallback.description}
        </p>
      </section>
    </div>
  );
}

/** Why the lower bound is used: 1 save from 2 views against 40 saves from 100 views. */
function WorkedExample({ confidence, percent }: { confidence: number; percent: number }) {
  const cases = [
    { name: "Author A", saves: 1, views: 2 },
    { name: "Author B", saves: 40, views: 100 },
  ].map((c) => ({ ...c, interval: wilsonInterval(c.saves, c.views, confidence)! }));
  const [a, b] = cases;

  return (
    <section>
      <SectionTitle>Worked example: why the lower bound</SectionTitle>
      <div className="overflow-x-auto rounded-lg border">
        <table className="w-full text-xs">
          <caption className="sr-only">
            Save rate and {percent}% Wilson interval for two example authors
          </caption>
          <thead className="bg-muted/60 text-muted-foreground">
            <tr>
              <th scope="col" className="px-3 py-2 text-left font-medium">Author</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Saves / views</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Raw rate</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">{percent}% interval</th>
              <th scope="col" className="px-3 py-2 text-right font-medium">Lower bound</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {cases.map((c) => (
              <tr key={c.name} className="border-t">
                <th scope="row" className="px-3 py-2 text-left font-medium">{c.name}</th>
                <td className="px-3 py-2 text-right">{c.saves} / {c.views}</td>
                <td className="px-3 py-2 text-right">{formatPercent(c.interval.estimate)}</td>
                <td className="px-3 py-2 text-right">
                  {formatPercent(c.interval.lower)}–{formatPercent(c.interval.upper)}
                </td>
                <td className="px-3 py-2 text-right font-semibold">{formatPercent(c.interval.lower)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-xs leading-5 text-muted-foreground">
        Author A has the higher raw rate, {formatPercent(a.interval.estimate)} against{" "}
        {formatPercent(b.interval.estimate)}. But 2 views say very little, so A&apos;s interval is
        wide and its lower bound is only {formatPercent(a.interval.lower)}. B&apos;s 100 views give
        a narrow interval with a lower bound of {formatPercent(b.interval.lower)}, so B ranks higher
        on save rate. The lower bound rewards a rate that is both high and backed by enough readers.
      </p>
      <Formula className="mt-2">
        Wilson: (p̂ + z²/2n ± z·√(p̂(1−p̂)/n + z²/4n²)) / (1 + z²/n)
      </Formula>
    </section>
  );
}

function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <h3 className="mb-2.5 font-mono text-[0.65rem] font-medium uppercase tracking-[0.2em] text-muted-foreground">
      {children}
    </h3>
  );
}

function Formula({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <code
      className={cn("block overflow-x-auto rounded-md bg-muted px-3 py-2 font-mono text-xs text-foreground", className)}
    >
      {children}
    </code>
  );
}
