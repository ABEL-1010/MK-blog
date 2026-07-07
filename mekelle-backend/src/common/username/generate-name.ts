import { randomInt } from 'node:crypto';
import { ADJECTIVES, NOUNS } from './word-lists';

/** Number of digits in the trailing numeric suffix (e.g. 4821). */
const SUFFIX_MIN = 1000;
const SUFFIX_MAX = 9999;

/** How many times we regenerate before falling back to a wider suffix. */
const DEFAULT_MAX_ATTEMPTS = 6;

function pick<T>(items: readonly T[]): T {
  // randomInt gives a cryptographically-strong, unbiased index in [0, len).
  return items[randomInt(items.length)];
}

/**
 * Generate a single Reddit-style display name, e.g. `Brave_Cedar_4821`.
 * Not guaranteed unique on its own — use {@link assignUniqueName} when the
 * name must not already exist.
 */
export function generateName(): string {
  const suffix = randomInt(SUFFIX_MIN, SUFFIX_MAX + 1);
  return `${pick(ADJECTIVES)}_${pick(NOUNS)}_${suffix}`;
}

/**
 * Produce a name that passes the caller's `exists` check.
 *
 * `exists` is injected (rather than importing Prisma here) so this stays a
 * pure, unit-testable function; Phase 2 wires it to a real DB lookup. We retry
 * a handful of times, and if we somehow keep colliding we widen the suffix so
 * the function can never hard-fail.
 */
export async function assignUniqueName(
  exists: (name: string) => Promise<boolean>,
  maxAttempts = DEFAULT_MAX_ATTEMPTS,
): Promise<string> {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const name = generateName();
    if (!(await exists(name))) return name;
  }

  // Extremely unlikely fallback: append extra entropy until one is free.
  for (;;) {
    const name = `${generateName()}_${randomInt(100000, 1000000)}`;
    if (!(await exists(name))) return name;
  }
}
