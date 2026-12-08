export interface DateRange {
  start: Date;
  end: Date;
}

export function getStartOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getEndOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(23, 59, 59, 999);
  return d;
}

export function getTodayRange(now = new Date()): DateRange {
  return {
    start: getStartOfDay(now),
    end: getEndOfDay(now),
  };
}

export function getYesterdayRange(now = new Date()): DateRange {
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  return {
    start: getStartOfDay(yesterday),
    end: getEndOfDay(yesterday),
  };
}

/**
 * Monday 00:00:00 of the current week through end of today.
 */
export function getThisWeekRange(now = new Date()): DateRange {
  const start = getStartOfDay(now);
  const day = start.getDay(); // 0 (Sun) - 6 (Sat)
  const diffToMonday = day === 0 ? 6 : day - 1;
  start.setDate(start.getDate() - diffToMonday);
  return {
    start,
    end: getEndOfDay(now),
  };
}

/**
 * Previous Monday 00:00:00 through Sunday 23:59:59.999.
 */
export function getLastWeekRange(now = new Date()): DateRange {
  const thisWeek = getThisWeekRange(now);
  const start = new Date(thisWeek.start);
  start.setDate(start.getDate() - 7);
  const end = new Date(thisWeek.start.getTime() - 1);
  return { start, end };
}
