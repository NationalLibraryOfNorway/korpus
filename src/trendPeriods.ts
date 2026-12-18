import type { TrendBucket, YearCountRow } from './api';

/** How dated trends treat periods with no papers: left out («dense») or kept as gaps on a calendar axis. */
export type TrendGaps = 'dense' | 'calendar';

export interface TrendPeriods {
  bucket: TrendBucket;
  dates: string[];
}

/**
 * Put dated rows (month, week, day) on one shared axis: each row's `year` becomes its place in the sorted
 * list of periods, so TrendChart can draw, smooth and zoom them as if they were years.
 *
 * A period with no papers (`perMillion: null`, `tokens: 0`) is absence, not zero. «dense» leaves out the
 * periods where none of the lines has papers, so a holiday corpus runs from holiday to holiday; «calendar»
 * keeps every period. Either way, a line's own periods without papers stay in as rows with `tokens: 0`,
 * which TrendChart draws as gaps. Rows without dates (years) pass through unchanged.
 */
export function indexPeriods(
  lists: YearCountRow[][],
  bucket: TrendBucket,
  gaps: TrendGaps
): { periods: TrendPeriods | null; lists: YearCountRow[][] } {
  if (bucket === 'year' || !lists.some((rows) => rows.some((r) => r.date))) return { periods: null, lists };
  const set = new Set<string>();
  for (const rows of lists) {
    for (const r of rows) {
      if (r.date && (gaps === 'calendar' || (r.perMillion !== null && r.tokens > 0))) set.add(r.date);
    }
  }
  const dates = [...set].sort();
  const index = new Map(dates.map((d, k) => [d, k]));
  return {
    periods: { bucket, dates },
    lists: lists.map((rows) =>
      rows
        .filter((r) => r.date !== undefined && index.has(r.date))
        .map((r) => ({ ...r, year: index.get(r.date as string) as number, perMillion: r.perMillion ?? 0 }))
    ),
  };
}

/** A choice of period in the options: a fixed bucket, or «auto», which follows the zoom (newspapers). */
export type TrendBucketChoice = TrendBucket | 'auto';

const DAY = 86_400_000;
const toTime = (d: string) => Date.parse(`${d}T00:00:00Z`);
const fromTime = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export function addDays(date: string, n: number): string {
  return fromTime(toTime(date) + Math.round(n) * DAY);
}

export function daysBetween(a: string, b: string): number {
  return Math.round((toTime(b) - toTime(a)) / DAY);
}

/** The last day of the period that starts on `date`. */
export function periodEnd(date: string, bucket: TrendBucket): string {
  if (bucket === 'day') return date;
  if (bucket === 'week') return addDays(date, 6);
  if (bucket === 'month') {
    const d = new Date(toTime(date));
    return fromTime(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0));
  }
  return `${date.slice(0, 4)}-12-31`;
}

/** Roughly how many periods of a bucket a span holds. */
export function periodsIn(from: string, to: string, bucket: TrendBucket): number {
  const days = daysBetween(from, to) + 1;
  return days / { day: 1, week: 7, month: 30.44, year: 365.25 }[bucket];
}

/**
 * The resolution that fits a span: at most about 150 points, so a few weeks give days, a year or two weeks,
 * ten years months, and anything longer years.
 */
export function autoBucket(from: string, to: string): TrendBucket {
  for (const b of ['day', 'week', 'month'] as TrendBucket[]) {
    if (periodsIn(from, to, b) <= 150) return b;
  }
  return 'year';
}

/** Resolutions worth offering for a span: from a handful of points to about 1,500. */
export function fittingBuckets(from: string, to: string): TrendBucket[] {
  return (['year', 'month', 'week', 'day'] as TrendBucket[]).filter((b) => {
    const n = periodsIn(from, to, b);
    return n >= 3 && n <= 1500;
  });
}
