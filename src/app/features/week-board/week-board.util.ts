import { buildDayWindow } from '../planner/util/build-day-window';
import { WEEK_BOARD_DAY_COUNT } from './week-board.const';

const ALL_WEEK_DAYS: readonly number[] = [0, 1, 2, 3, 4, 5, 6];

/** Day strings (e.g. `2026-10-22`) of the Week Board, starting at `start`. */
export const getWeekBoardDayStrs = (
  start: Date,
  toDayStr: (d: Date) => string,
  count: number = WEEK_BOARD_DAY_COUNT,
): string[] => buildDayWindow(start, count, ALL_WEEK_DAYS, toDayStr);
