// When the card shows, and which version, from a yearly calendar (local time).
// Default season:
//   1 Dec  - 25 Dec  -> "christmas": Merry Christmas & a Happy New Year
//   26 Dec - 8 Jan   -> "new-year":  Happy New Year
//   9 Jan  - 30 Nov  -> "hidden":    nothing is rendered

export type HolidayPhase = 'christmas' | 'new-year';
export type HolidayPhaseOrHidden = HolidayPhase | 'hidden';

/** A day of the year: month is 1-12. */
export interface MonthDay {
  month: number;
  day: number;
}

export interface HolidaySchedule {
  /** First day the card shows. Default 1 Dec. */
  showFrom?: MonthDay;
  /** First day of the New Year version. Default 26 Dec. */
  newYearFrom?: MonthDay;
  /** First day the card is hidden again. Default 9 Jan. */
  hideFrom?: MonthDay;
}

export const DEFAULT_SCHEDULE: Required<HolidaySchedule> = {
  showFrom: { month: 12, day: 1 },
  newYearFrom: { month: 12, day: 26 },
  hideFrom: { month: 1, day: 9 },
};

const key = (md: MonthDay) => md.month * 100 + md.day;

// [start, end) on a yearly cycle; the range may wrap past 31 Dec.
function inRange(x: number, start: number, end: number): boolean {
  return start <= end ? x >= start && x < end : x >= start || x < end;
}

export function getHolidayPhase(now: Date = new Date(), schedule: HolidaySchedule = {}): HolidayPhaseOrHidden {
  const s = { ...DEFAULT_SCHEDULE, ...schedule };
  const today = (now.getMonth() + 1) * 100 + now.getDate();
  if (!inRange(today, key(s.showFrom), key(s.hideFrom))) return 'hidden';
  if (inRange(today, key(s.newYearFrom), key(s.hideFrom))) return 'new-year';
  return 'christmas';
}

/** The New Year being greeted: next year from July to December, this year from January to June. */
export function getGreetingYear(now: Date = new Date()): number {
  return now.getMonth() >= 6 ? now.getFullYear() + 1 : now.getFullYear();
}
