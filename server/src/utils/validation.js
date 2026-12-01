import { getTodayDateString, isValidDateString } from './dateUtils.js';

export const VALID_SLOTS = [
  'Morning (fasting)',
  'After breakfast',
  'After lunch',
  'After dinner',
];

export function validateRegisterInput({ name, email, password }) {
  if (!name || typeof name !== 'string' || name.trim().length < 2) {
    return 'Name must be at least 2 characters long.';
  }
  if (
    !email ||
    typeof email !== 'string' ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  ) {
    return 'Please enter a valid email address.';
  }
  if (!password || typeof password !== 'string' || password.length < 6) {
    return 'Password must be at least 6 characters long.';
  }
  return null;
}

export function validateLoginInput({ email, password }) {
  if (!email || typeof email !== 'string' || !email.trim()) {
    return 'Please enter your email address.';
  }
  if (!password || typeof password !== 'string') {
    return 'Please enter your password.';
  }
  return null;
}

/**
 * Validates reading payload fields (date, slot, value).
 * Returns { error: string } or { data: { readingDate, slot, value } }.
 */
export function validateReadingInput(
  { date, slot, value },
  todayStr = getTodayDateString()
) {
  if (!date || !isValidDateString(date)) {
    return { error: 'Please select a valid date (YYYY-MM-DD).' };
  }

  if (date > todayStr) {
    return { error: 'Date cannot be in the future.' };
  }

  if (!slot || !VALID_SLOTS.includes(slot)) {
    return {
      error: `Slot must be one of: ${VALID_SLOTS.join(', ')}.`,
    };
  }

  if (value === undefined || value === null || String(value).trim() === '') {
    return { error: 'Please enter a glucose value.' };
  }

  const num = Number(value);
  if (!Number.isInteger(num) || num < 40 || num > 600) {
    return { error: 'Value must be between 40 and 600 mg/dl.' };
  }

  return {
    data: {
      readingDate: date,
      slot,
      value: num,
    },
  };
}
