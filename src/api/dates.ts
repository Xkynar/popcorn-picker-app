const DAY_MS = 24 * 60 * 60 * 1000;

/** A film this close to its end date gets a "leaving soon" hint. */
export const LEAVING_SOON_DAYS = 7;

function startOfDay(date: Date): number {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

/** Whole days from today until `end` (0 = today, negative = past). */
export function daysLeft(end: Date, now: Date = new Date()): number {
  return Math.round((startOfDay(end) - startOfDay(now)) / DAY_MS);
}

/** "Last day today", "Leaving tomorrow", "Leaving in 5 days", or null. */
export function leavingSoon(end: Date | null, now: Date = new Date()): string | null {
  if (!end) return null;
  const days = daysLeft(end, now);
  if (days < 0 || days > LEAVING_SOON_DAYS) return null;
  if (days === 0) return 'Last day today';
  if (days === 1) return 'Leaving tomorrow';
  return `Leaving in ${days} days`;
}

/** "Showing until Wed, 24 Dec", or null for unknown or past dates. */
export function showingUntil(end: Date | null, now: Date = new Date()): string | null {
  if (!end || daysLeft(end, now) < 0) return null;
  const formatted = end.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  return `Showing until ${formatted}`;
}
