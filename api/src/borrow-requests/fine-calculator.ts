/**
 * Fine policy:
 * - Inputs are interpreted by UTC calendar date, avoiding host-timezone drift.
 * - The daily rate is rounded to the nearest cent before multiplication.
 * - The result is returned as a number rounded to two decimal places.
 * - Negative rates are rejected; early/on-time returns always cost zero.
 */
export type FineDateInput = Date | string;
export type FineRateInput = number | string;

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcCalendarDay(value: FineDateInput, label: string): number {
  const date = value instanceof Date ? value : new Date(value);
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    throw new TypeError(`${label} must be a valid date`);
  }

  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
  );
}

function toRateCents(ratePerDay: FineRateInput): number {
  const rate = typeof ratePerDay === "number"
    ? ratePerDay
    : Number(ratePerDay);

  if (!Number.isFinite(rate) || rate < 0) {
    throw new RangeError("ratePerDay must be a finite, non-negative amount");
  }

  const cents = Math.round(rate * 100);
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError("ratePerDay is outside the supported monetary range");
  }
  return cents;
}

export function calculateFine(
  dueDate: FineDateInput,
  returnDate: FineDateInput,
  ratePerDay: FineRateInput,
): number {
  const dueDay = toUtcCalendarDay(dueDate, "dueDate");
  const returnedDay = toUtcCalendarDay(returnDate, "returnDate");
  const rateCents = toRateCents(ratePerDay);

  const overdueDays = Math.max(0, Math.floor((returnedDay - dueDay) / DAY_MS));
  const fineCents = overdueDays * rateCents;

  if (!Number.isSafeInteger(fineCents)) {
    throw new RangeError("Calculated fine exceeds the supported monetary range");
  }

  return Number((fineCents / 100).toFixed(2));
}
