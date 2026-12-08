import { getWeekBoardDayStrs } from './week-board.util';
import { WEEK_BOARD_DAY_COUNT } from './week-board.const';

describe('getWeekBoardDayStrs()', () => {
  const toDayStr = (d: Date): string =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
      d.getDate(),
    ).padStart(2, '0')}`;

  it('returns today plus the next 7 days by default', () => {
    const days = getWeekBoardDayStrs(new Date(2026, 9, 22, 9, 30), toDayStr);
    expect(days.length).toBe(WEEK_BOARD_DAY_COUNT);
    expect(days[0]).toBe('2026-10-22');
    expect(days[7]).toBe('2026-10-29');
  });

  it('rolls over month and year boundaries', () => {
    const days = getWeekBoardDayStrs(new Date(2026, 11, 29, 23, 59), toDayStr, 4);
    expect(days).toEqual(['2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01']);
  });

  it('does not mutate the start date', () => {
    const start = new Date(2026, 9, 22, 23, 0);
    const before = start.getTime();
    getWeekBoardDayStrs(start, toDayStr);
    expect(start.getTime()).toBe(before);
  });
});
