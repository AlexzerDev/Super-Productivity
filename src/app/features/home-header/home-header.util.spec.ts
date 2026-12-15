import {
  getGreetingPeriod,
  getNextCalendarEvent,
  parseQuotes,
  pickQuoteForDay,
} from './home-header.util';
import {
  ScheduleCalendarMapEntry,
  ScheduleFromCalendarEvent,
} from '../schedule/schedule.model';

const HOUR = 60 * 60 * 1000;

const ev = (
  id: string,
  start: number,
  duration: number,
  extra: Partial<ScheduleFromCalendarEvent> = {},
): ScheduleFromCalendarEvent => ({
  id,
  calProviderId: 'p',
  title: id,
  start,
  duration,
  issueProviderKey: 'ICAL',
  ...extra,
});

describe('home-header util', () => {
  describe('getGreetingPeriod()', () => {
    it('maps hours to periods', () => {
      expect(getGreetingPeriod(4)).toBe('NIGHT');
      expect(getGreetingPeriod(5)).toBe('MORNING');
      expect(getGreetingPeriod(11)).toBe('MORNING');
      expect(getGreetingPeriod(12)).toBe('AFTERNOON');
      expect(getGreetingPeriod(16)).toBe('AFTERNOON');
      expect(getGreetingPeriod(17)).toBe('EVENING');
      expect(getGreetingPeriod(21)).toBe('EVENING');
      expect(getGreetingPeriod(22)).toBe('NIGHT');
      expect(getGreetingPeriod(0)).toBe('NIGHT');
    });
  });

  describe('parseQuotes()', () => {
    it('splits lines, trims and drops empty ones', () => {
      expect(parseQuotes('  a \r\n\n b\n   \n')).toEqual(['a', 'b']);
    });

    it('handles empty input', () => {
      expect(parseQuotes('')).toEqual([]);
      expect(parseQuotes(undefined)).toEqual([]);
      expect(parseQuotes(null)).toEqual([]);
    });
  });

  describe('pickQuoteForDay()', () => {
    it('returns an empty string without quotes', () => {
      expect(pickQuoteForDay([], '2026-12-15')).toBe('');
    });

    it('is stable for the same day and always one of the quotes', () => {
      const quotes = ['a', 'b', 'c'];
      const first = pickQuoteForDay(quotes, '2026-12-15');
      expect(pickQuoteForDay(quotes, '2026-12-15')).toBe(first);
      expect(quotes).toContain(first);
    });

    it('returns the only quote when there is one', () => {
      expect(pickQuoteForDay(['only'], '2026-12-16')).toBe('only');
    });
  });

  describe('getNextCalendarEvent()', () => {
    const now = 1_000 * HOUR;

    it('returns null without events', () => {
      expect(getNextCalendarEvent([], now)).toBeNull();
      expect(getNextCalendarEvent([{ items: [] }], now)).toBeNull();
    });

    it('picks the earliest event that has not ended, across providers', () => {
      const entries: ScheduleCalendarMapEntry[] = [
        { items: [ev('later', now + 5 * HOUR, HOUR)] },
        { items: [ev('sooner', now + HOUR, HOUR), ev('past', now - 3 * HOUR, HOUR)] },
      ];
      expect(getNextCalendarEvent(entries, now)?.id).toBe('sooner');
    });

    it('keeps a running event', () => {
      const entries = [{ items: [ev('running', now - HOUR / 2, HOUR)] }];
      expect(getNextCalendarEvent(entries, now)?.id).toBe('running');
    });

    it('skips ended and all-day events', () => {
      const entries = [
        {
          items: [
            ev('ended', now - 2 * HOUR, HOUR),
            ev('allday', now + HOUR, 0, { isAllDay: true }),
            ev('long', now + HOUR, 24 * HOUR),
          ],
        },
      ];
      expect(getNextCalendarEvent(entries, now)).toBeNull();
    });
  });
});
