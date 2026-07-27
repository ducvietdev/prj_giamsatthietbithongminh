/**
 * Lightweight IANA-timezone helpers built on Intl, used to evaluate
 * schedules ("HH:mm" local time) against UTC-stored timestamps without
 * pulling in a date library.
 */

export function getUtcOffsetMinutes(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    timeZoneName: 'shortOffset',
  }).formatToParts(date);

  const offsetPart = parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+0';
  const match = offsetPart.match(/GMT([+-])(\d+)(?::(\d+))?/);
  if (!match) return 0;

  const sign = match[1] === '-' ? -1 : 1;
  const hours = parseInt(match[2], 10);
  const minutes = match[3] ? parseInt(match[3], 10) : 0;
  return sign * (hours * 60 + minutes);
}

/** Converts a "local wall-clock as if UTC" millisecond value back to a real UTC Date. */
export function localMsToUtcDate(localMs: number, offsetMinutes: number): Date {
  return new Date(localMs - offsetMinutes * 60000);
}

/** Converts a real UTC Date to a "local wall-clock as if UTC" millisecond value. */
export function utcDateToLocalMs(date: Date, offsetMinutes: number): number {
  return date.getTime() + offsetMinutes * 60000;
}
