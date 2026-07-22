"use client";

import type { ComponentType } from "react";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Gamepad2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Game2048 } from "@/components/public/games/game-2048";

// Games with a `Component` are playable in-panel; the rest toast "coming soon".
type Game = { id: string; name: string; emoji: string; Component?: ComponentType };

const GAMES: Game[] = [
  { id: "2048", name: "2048", emoji: "🔢", Component: Game2048 },
  { id: "tic-tac-toe", name: "Tic-Tac-Toe", emoji: "⭕" },
  { id: "snake", name: "Snake", emoji: "🐍" },
  { id: "memory", name: "Memory Match", emoji: "🧠" },
  { id: "word-hunt", name: "Word Hunt", emoji: "🔤" },
  { id: "sudoku", name: "Sudoku", emoji: "🧩" },
];

/**
 * Chatbot-style floating widget pinned to the bottom-left. Collapsed, it's a
 * small non-scrollable launcher card; clicking expands it into a ~half-screen
 * panel listing the games. Mounted in the public layout, so it appears on the
 * landing page and all user pages but never in the admin area.
 */
export function GamesWidget() {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const active = GAMES.find((g) => g.id === activeId) ?? null;
  const ActiveGame = active?.Component ?? null;

  function close() {
    setOpen(false);
    setActiveId(null);
  }

  const transition = reduceMotion
    ? { duration: 0 }
    : { duration: 0.25, ease: [0.16, 1, 0.3, 1] as const };

  return (
    <div className="fixed bottom-4 left-4 z-40 print:hidden">
      <AnimatePresence mode="wait" initial={false}>
        {open ? (
          <motion.div
            key="panel"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={transition}
            style={{ transformOrigin: "bottom left" }}
            className="flex h-[55vh] max-h-140 w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background/95 shadow-2xl backdrop-blur-xl"
            role="dialog"
            aria-label="Games"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              {active ? (
                <button
                  type="button"
                  onClick={() => setActiveId(null)}
                  className="flex items-center gap-2 text-sm font-semibold transition-colors hover:text-primary"
                >
                  <ArrowLeft className="size-4" />
                  {active.name}
                </button>
              ) : (
                <div className="flex items-center gap-2.5">
                  <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Gamepad2 className="size-4" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold">Games</p>
                    <p className="text-xs text-muted-foreground">Take a quick break</p>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={close}
                aria-label="Close games"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Body: an active game, or the list */}
            {ActiveGame ? (
              <div className="flex-1 overflow-y-auto p-4">
                <ActiveGame />
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-3">
                  <ul className="flex flex-col gap-2">
                    {GAMES.map((game) => (
                      <li key={game.id}>
                        <button
                          type="button"
                          onClick={() =>
                            game.Component
                              ? setActiveId(game.id)
                              : toast.info(`${game.name} is coming soon.`)
                          }
                          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted"
                        >
                          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-muted text-xl">
                            {game.emoji}
                          </span>
                          <span className="flex-1 text-sm font-semibold">{game.name}</span>
                          <Badge
                            variant={game.Component ? "default" : "secondary"}
                            className="text-[0.65rem] uppercase tracking-wide"
                          >
                            {game.Component ? "Play" : "Soon"}
                          </Badge>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>

                <p className="border-t border-border px-4 py-2.5 text-center text-xs text-muted-foreground">
                  More games coming soon
                </p>
              </>
            )}
          </motion.div>
        ) : (
          <motion.button
            key="launcher"
            type="button"
            onClick={() => setOpen(true)}
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={transition}
            aria-label="Open games"
            className="flex items-center gap-2.5 rounded-full border border-border bg-background/95 py-2.5 pl-2.5 pr-5 shadow-lg backdrop-blur-xl transition-colors hover:bg-muted"
          >
            <span className="inline-flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Gamepad2 className="size-5" />
            </span>
            <span className="text-sm font-semibold">Games</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
