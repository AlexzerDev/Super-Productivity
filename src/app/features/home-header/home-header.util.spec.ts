import { chooseSessionQuote, getGreetingPeriod, parseQuotes } from './home-header.util';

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

  describe('chooseSessionQuote()', () => {
    const quotes = ['a', 'b', 'c'];

    it('returns an empty string without quotes', () => {
      expect(chooseSessionQuote([], null, null)).toBe('');
    });

    it('keeps the current quote while it is still in the list', () => {
      expect(chooseSessionQuote(quotes, 'b', 'a', () => 0)).toBe('b');
    });

    it('picks a new one when the current quote was removed', () => {
      expect(chooseSessionQuote(['x', 'y'], 'gone', null, () => 0)).toBe('x');
    });

    it('avoids the quote of the previous start', () => {
      expect(chooseSessionQuote(quotes, null, 'a', () => 0)).toBe('b');
      expect(chooseSessionQuote(quotes, null, 'c', () => 0.999)).toBe('b');
    });

    it('can pick every other quote across the random range', () => {
      const picked = new Set(
        [0, 0.4, 0.99].map((r) => chooseSessionQuote(quotes, null, 'a', () => r)),
      );
      expect(picked).toEqual(new Set(['b', 'c']));
    });

    it('repeats the only quote', () => {
      expect(chooseSessionQuote(['only'], null, 'only', () => 0.5)).toBe('only');
    });
  });
});
