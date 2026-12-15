import {
  isAllDayCalendarEvent,
  ScheduleCalendarMapEntry,
  ScheduleFromCalendarEvent,
} from '../schedule/schedule.model';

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
 * Picks the quote for a given day. The same day always yields the same quote
 * (so it doesn't flicker on re-render), and it changes from day to day.
 */
export const pickQuoteForDay = (quotes: string[], dayStr: string): string => {
  if (!quotes.length) {
    return '';
  }
  let hash = 0;
  for (let i = 0; i < dayStr.length; i++) {
    hash = (hash * 31 + dayStr.charCodeAt(i)) >>> 0;
  }
  return quotes[hash % quotes.length];
};

/**
 * The next timed calendar event that has not ended yet (a running event counts,
 * so the card doesn't vanish the minute it starts). All-day events are skipped:
 * they have no start time to count down to.
 */
export const getNextCalendarEvent = (
  entries: ScheduleCalendarMapEntry[],
  now: number,
): ScheduleFromCalendarEvent | null => {
  let next: ScheduleFromCalendarEvent | null = null;
  for (const entry of entries) {
    for (const ev of entry.items) {
      if (isAllDayCalendarEvent(ev) || ev.start + ev.duration <= now) {
        continue;
      }
      if (!next || ev.start < next.start) {
        next = ev;
      }
    }
  }
  return next;
};
