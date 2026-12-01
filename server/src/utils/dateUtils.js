const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Returns today's date in YYYY-MM-DD using local calendar time.
 */
export function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a string is a real calendar date in YYYY-MM-DD format.
 */
export function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return (
    dt.getUTCFullYear() === y &&
    dt.getUTCMonth() === m - 1 &&
    dt.getUTCDate() === d
  );
}

/**
 * Given a valid YYYY-MM-DD string, returns the date ranges for:
 * - daily: { start: dateStr, end: dateStr }
 * - monthToDate: { start: YYYY-MM-01, end: dateStr }
 * - monthly (previous calendar month): { start: prevYYYY-prevMM-01, end: prevYYYY-prevMM-lastDay }
 */
export function getReportRanges(dateStr) {
  const [year, month] = dateStr.split('-').map(Number);

  const monthPadded = String(month).padStart(2, '0');
  const monthToDateStart = `${year}-${monthPadded}-01`;

  const prevMonthDate = new Date(Date.UTC(year, month - 2, 1));
  const prevYear = prevMonthDate.getUTCFullYear();
  const prevMonth = prevMonthDate.getUTCMonth() + 1;
  const prevMonthPadded = String(prevMonth).padStart(2, '0');
  const lastDayOfPrevMonth = new Date(Date.UTC(year, month - 1, 0)).getUTCDate();

  return {
    daily: { start: dateStr, end: dateStr },
    monthToDate: { start: monthToDateStart, end: dateStr },
    monthly: {
      start: `${prevYear}-${prevMonthPadded}-01`,
      end: `${prevYear}-${prevMonthPadded}-${String(lastDayOfPrevMonth).padStart(2, '0')}`,
    },
  };
}
