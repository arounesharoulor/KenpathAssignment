export const SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export function getTodayDateString(now = new Date()) {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDisplayDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatShortDate(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  });
}

export function formatRangeLabel(startDate, endDate) {
  if (startDate === endDate) {
    return formatDisplayDate(startDate);
  }
  return `${formatShortDate(startDate)} – ${formatDisplayDate(endDate)}`;
}

export function getGlucoseBadgeClass(value) {
  if (value < 70) return 'value-badge badge-low';
  if (value <= 140) return 'value-badge badge-normal';
  if (value <= 180) return 'value-badge badge-elevated';
  return 'value-badge badge-high';
}

export function validateReadingForm(
  { date, slot, value },
  todayStr = getTodayDateString()
) {
  if (!date) {
    return 'Please select a valid date.';
  }
  if (date > todayStr) {
    return 'Date cannot be in the future.';
  }
  if (!SLOTS.includes(slot)) {
    return 'Please select a valid time slot.';
  }
  if (value === undefined || value === null || String(value).trim() === '') {
    return 'Please enter a glucose value.';
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num < 40 || num > 600) {
    return 'Value must be between 40 and 600 mg/dl.';
  }
  return null;
}
