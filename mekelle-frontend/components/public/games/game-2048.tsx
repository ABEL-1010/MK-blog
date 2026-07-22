"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { RotateCcw } from "lucide-react";

type Board = number[][];
type Dir = "left" | "right" | "up" | "down";
type GameState = { board: Board; score: number; won: boolean };

const SIZE = 4;

const emptyBoard = (): Board =>
  Array.from({ length: SIZE }, () => Array<number>(SIZE).fill(0));

const clone = (b: Board): Board => b.map((row) => [...row]);

function spawn(b: Board): Board {
  const empties: [number, number][] = [];
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) if (b[r][c] === 0) empties.push([r, c]);
  if (empties.length === 0) return b;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const next = clone(b);
  next[r][c] = Math.random() < 0.9 ? 2 : 4;
  return next;
}

/** Slide + merge one row toward the left. Returns the new row and points won. */
function slide(line: number[]): { line: number[]; gained: number } {
  const nums = line.filter((n) => n !== 0);
  const out: number[] = [];
  let gained = 0;
  for (let i = 0; i < nums.length; i++) {
    if (i + 1 < nums.length && nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2;
      out.push(merged);
      gained += merged;
      i++; // consume the pair
    } else {
      out.push(nums[i]);
    }
  }
  while (out.length < SIZE) out.push(0);
  return { line: out, gained };
}

const transpose = (b: Board): Board =>
  b[0].map((_, c) => b.map((row) => row[c]));

const reverseRows = (b: Board): Board => b.map((row) => [...row].reverse());

/** Apply a move by normalizing every direction to a leftward slide. */
function move(b: Board, dir: Dir): { board: Board; gained: number; moved: boolean } {
  let work = clone(b);
  if (dir === "right") work = reverseRows(work);
  else if (dir === "up") work = transpose(work);
  else if (dir === "down") work = reverseRows(transpose(work));

  let gained = 0;
  work = work.map((row) => {
    const res = slide(row);
    gained += res.gained;
    return res.line;
  });

  if (dir === "right") work = reverseRows(work);
  else if (dir === "up") work = transpose(work);
  else if (dir === "down") work = transpose(reverseRows(work));

  const moved = JSON.stringify(work) !== JSON.stringify(b);
  return { board: work, gained, moved };
}

function hasMoves(b: Board): boolean {
  for (let r = 0; r < SIZE; r++)
    for (let c = 0; c < SIZE; c++) {
      if (b[r][c] === 0) return true;
      if (c + 1 < SIZE && b[r][c] === b[r][c + 1]) return true;
      if (r + 1 < SIZE && b[r][c] === b[r + 1][c]) return true;
    }
  return false;
}

const startBoard = (): Board => spawn(spawn(emptyBoard()));

/** Amber ramp: higher tiles get darker/richer, keeping the brand palette. */
function tileStyle(value: number): React.CSSProperties {
  if (value === 0) return {};
  const exp = Math.log2(value); // 1 for 2, 11 for 2048
  const light = Math.max(24, 84 - exp * 6);
  return {
    backgroundColor: `hsl(37 92% ${light}%)`,
    color: light < 52 ? "#fff" : "hsl(0 0% 12%)",
    fontSize: value >= 1000 ? "0.95rem" : value >= 100 ? "1.1rem" : "1.35rem",
  };
}

export function Game2048() {
  const [state, setState] = useState<GameState>(() => ({
    board: startBoard(),
    score: 0,
    won: false,
  }));
  const [best, setBest] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  const over = !hasMoves(state.board);

  useEffect(() => {
    setBest((b) => Math.max(b, state.score));
  }, [state.score]);

  const doMove = useCallback((dir: Dir) => {
    setState((prev) => {
      if (!hasMoves(prev.board)) return prev;
      const { board: next, gained, moved } = move(prev.board, dir);
      if (!moved) return prev;
      const spawned = spawn(next);
      const won = prev.won || spawned.some((row) => row.some((v) => v >= 2048));
      return { board: spawned, score: prev.score + gained, won };
    });
  }, []);

  function reset() {
    setState({ board: startBoard(), score: 0, won: false });
    setDismissed(false);
  }

  // Keyboard control (arrows + WASD). Active only while this game is mounted.
  useEffect(() => {
    const keys: Record<string, Dir> = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
      ArrowDown: "down",
      a: "left",
      d: "right",
      w: "up",
      s: "down",
    };
    const onKey = (e: KeyboardEvent) => {
      const dir = keys[e.key];
      if (!dir) return;
      e.preventDefault();
      doMove(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doMove]);

  // Swipe control for touch.
  const touchRef = useRef<{ x: number; y: number } | null>(null);
  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    touchRef.current = { x: t.clientX, y: t.clientY };
  }
  function onTouchEnd(e: React.TouchEvent) {
    const start = touchRef.current;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    touchRef.current = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) doMove(dx > 0 ? "right" : "left");
    else doMove(dy > 0 ? "down" : "up");
  }

  const showOverlay = (state.won && !dismissed) || over;

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Scores + reset */}
      <div className="flex w-full items-center justify-between gap-2">
        <div className="flex gap-2">
          <ScoreBox label="Score" value={state.score} />
          <ScoreBox label="Best" value={best} />
        </div>
        <button
          type="button"
          onClick={reset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs font-semibold transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3.5" />
          New
        </button>
      </div>

      {/* Board */}
      <div
        className="relative w-full max-w-64 touch-none select-none rounded-xl bg-muted p-2"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="grid grid-cols-4 gap-2">
          {state.board.flatMap((row, r) =>
            row.map((value, c) => (
              <div
                key={`${r}-${c}`}
                style={tileStyle(value)}
                className="grid aspect-square place-items-center rounded-lg bg-background font-bold tabular-nums"
              >
                {value !== 0 ? value : ""}
              </div>
            )),
          )}
        </div>

        {showOverlay && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-xl bg-background/85 backdrop-blur-sm">
            <p className="font-serif text-xl font-semibold">
              {over ? "Game over" : "You made 2048!"}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={reset}
                className="rounded-full bg-foreground px-4 py-2 text-sm font-semibold text-background transition-colors hover:bg-foreground/90"
              >
                Play again
              </button>
              {state.won && !over && (
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  className="rounded-full border border-border px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
                >
                  Keep going
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-muted-foreground">
        Use arrow keys or swipe to combine tiles.
      </p>
    </div>
  );
}

function ScoreBox({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg bg-muted px-3 py-1.5 text-center">
      <p className="text-[0.6rem] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="text-sm font-bold tabular-nums">{value}</p>
    </div>
  );
}
