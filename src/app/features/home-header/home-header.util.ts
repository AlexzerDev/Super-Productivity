export type GreetingPeriod = 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';

/** 05–11 morning, 12–16 afternoon, 17–21 evening, 22–04 night. */
export const getGreetingPeriod = (hour: number): GreetingPeriod => {
  if (hour >= 5 && hour < 12) {
    return 'MORNING';
  }
  if (hour >= 12 && hour < 17) {
    return 'AFTERNOON';
  }
  if (hour >= 17 && hour < 22) {
    return 'EVENING';
  }
  return 'NIGHT';
};

/** One quote per non-empty line; surrounding whitespace is ignored. */
export const parseQuotes = (raw: string | null | undefined): string[] =>
  (raw ?? '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

/**
 * Chooses the quote to show for this app session.
 *  - Keeps `current` while it is still in the list, so the quote doesn't change
 *    while the app is running (only when the user edits it out of the list).
 *  - Otherwise picks randomly, avoiding `last` (the one shown at the previous
 *    start) whenever there is more than one quote, so restarts feel different.
 */
export const chooseSessionQuote = (
  quotes: string[],
  current: string | null,
  last: string | null,
  random: () => number = Math.random,
): string => {
  if (!quotes.length) {
    return '';
  }
  if (current !== null && quotes.includes(current)) {
    return current;
  }
  const candidates = quotes.length > 1 ? quotes.filter((q) => q !== last) : quotes;
  const pool = candidates.length ? candidates : quotes;
  const idx = Math.min(pool.length - 1, Math.floor(random() * pool.length));
  return pool[idx];
};

/** Quote rotation choices in minutes; `0` means "only when the app starts". */
export const DEFAULT_QUOTE_INTERVAL_MINUTES = 60;

/** True when a quote shown since `sinceMs` should be swapped for a new one. */
export const isQuoteExpired = (
  sinceMs: number,
  nowMs: number,
  intervalMinutes: number | null | undefined,
): boolean => {
  const minutes = Number(intervalMinutes ?? DEFAULT_QUOTE_INTERVAL_MINUTES);
  if (!Number.isFinite(minutes) || minutes <= 0) {
    return false;
  }
  return nowMs - sinceMs >= minutes * 60 * 1000;
};
