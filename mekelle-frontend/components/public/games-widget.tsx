"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Gamepad2, X } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

// Placeholder line-up — real games get wired in later. Each entry becomes a
// row in the expanded panel.
const GAMES = [
  { name: "Tic-Tac-Toe", emoji: "⭕" },
  { name: "2048", emoji: "🔢" },
  { name: "Snake", emoji: "🐍" },
  { name: "Memory Match", emoji: "🧠" },
  { name: "Word Hunt", emoji: "🔤" },
  { name: "Sudoku", emoji: "🧩" },
];

/**
 * Chatbot-style floating widget pinned to the bottom-left. Collapsed, it's a
 * small non-scrollable launcher card; clicking expands it into a ~half-screen
 * panel listing the games. Mounted in the public layout, so it appears on the
 * landing page and all user pages but never in the admin area.
 */
export function GamesWidget() {
  const [open, setOpen] = useState(false);
  const reduceMotion = useReducedMotion();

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
            className="flex h-[50vh] max-h-[560px] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border bg-background/95 shadow-2xl backdrop-blur-xl"
            role="dialog"
            aria-label="Games"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Gamepad2 className="size-4" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold">Games</p>
                  <p className="text-xs text-muted-foreground">Take a quick break</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close games"
                className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            {/* Games list */}
            <div className="flex-1 overflow-y-auto p-2">
              <ul className="flex flex-col gap-1">
                {GAMES.map((game) => (
                  <li key={game.name}>
                    <button
                      type="button"
                      onClick={() => toast.info(`${game.name} is coming soon.`)}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-muted"
                    >
                      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-lg">
                        {game.emoji}
                      </span>
                      <span className="flex-1 text-sm font-medium">{game.name}</span>
                      <Badge variant="secondary" className="text-[0.65rem] uppercase tracking-wide">
                        Soon
                      </Badge>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <p className="border-t border-border px-4 py-2.5 text-center text-xs text-muted-foreground">
              More games coming soon
            </p>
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
            className="flex items-center gap-2.5 rounded-full border border-border bg-background/95 py-2.5 pl-2.5 pr-4 shadow-lg backdrop-blur-xl transition-colors hover:bg-muted"
          >
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Gamepad2 className="size-4" />
            </span>
            <span className="text-sm font-semibold">Games</span>
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}
