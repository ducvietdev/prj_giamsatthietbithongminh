/**
 * Helpers to compute which parts of a usage session fall outside the
 * allowed schedule windows for a given day.
 *
 * All times are represented as minutes-since-midnight (0-1439) in the
 * app's configured timezone (see APP_TIMEZONE). A "session" that spans
 * midnight must be split per calendar day by the caller before calling
 * subtractAllowed().
 */

export interface MinuteRange {
  start: number; // minutes since midnight, inclusive
  end: number; // minutes since midnight, exclusive
}

export function timeStringToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

/** Merge overlapping/adjacent ranges and sort them. */
export function mergeRanges(ranges: MinuteRange[]): MinuteRange[] {
  const sorted = [...ranges]
    .filter((r) => r.end > r.start)
    .sort((a, b) => a.start - b.start);
  const merged: MinuteRange[] = [];
  for (const r of sorted) {
    const last = merged[merged.length - 1];
    if (last && r.start <= last.end) {
      last.end = Math.max(last.end, r.end);
    } else {
      merged.push({ ...r });
    }
  }
  return merged;
}

/**
 * Subtract the allowed ranges from a session range, returning the
 * leftover sub-ranges that are NOT covered by any allowed window
 * (i.e. the disallowed / violation ranges).
 */
export function subtractAllowed(
  session: MinuteRange,
  allowed: MinuteRange[],
): MinuteRange[] {
  const merged = mergeRanges(allowed);
  let cursor = session.start;
  const leftover: MinuteRange[] = [];

  for (const a of merged) {
    if (a.end <= cursor) continue;
    if (a.start >= session.end) break;

    if (a.start > cursor) {
      leftover.push({ start: cursor, end: Math.min(a.start, session.end) });
    }
    cursor = Math.max(cursor, a.end);
    if (cursor >= session.end) break;
  }

  if (cursor < session.end) {
    leftover.push({ start: cursor, end: session.end });
  }

  return leftover.filter((r) => r.end > r.start);
}
