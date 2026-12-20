import { buildCorpusRequest, fetchCorpusFacets } from './api';

/**
 * The period peptide: a corpus cut into periods of whole years, one new corpus per period.
 * The year counts come from /corpus/facets (at most 200 values a call, so one call per
 * century prefix); the periods are counted in the browser, and only «make» calls /corpus.
 */

/** At most this many corpora from one split: the map gets crowded, and each is one /corpus call. */
export const PERIODS_MAX = 50;
export const PERIOD_STEPS = [1, 5, 10, 25, 50, 100] as const;
/** Suggestions for «n equal parts». */
export const PERIOD_PARTS = [2, 3, 4, 5, 6, 8, 10] as const;
export type PeriodMode = 'years' | 'equal';

/** Year values are strings; books go back to 1473, so the prefixes 14–20 cover every year. */
const PREFIXES = ['14', '15', '16', '17', '18', '19', '20'];

export type YearCounts = Map<number, number>;

/** Documents per year in a corpus (`node` is a /corpus query node: its token or its whole collection). */
export async function readYearCounts(baseUrl: string, node: Record<string, unknown>): Promise<YearCounts> {
  const scope = typeof node.token === 'string' ? { corpusToken: node.token } : { query: node };
  const parts = await Promise.all(
    PREFIXES.map((prefix) => fetchCorpusFacets(baseUrl, { k: 'year', prefix, limit: 200, ...scope }))
  );
  const counts: YearCounts = new Map();
  for (const { data } of parts) {
    for (const v of data.values ?? []) {
      const y = Number.parseInt(String(v.value), 10);
      if (Number.isFinite(y) && v.docs > 0) counts.set(y, (counts.get(y) ?? 0) + v.docs);
    }
  }
  return counts;
}

export interface Period {
  from: number;
  to: number;
  docs: number;
}

/**
 * Periods of `step` years between `from` and `to`, on round years (1950–1959 for 10), cut at the
 * ends of the span. Periods without documents are left out.
 */
export function makePeriods(counts: YearCounts, step: number, from: number, to: number): Period[] {
  const out: Period[] = [];
  for (let start = Math.floor(from / step) * step; start <= to; start += step) {
    const a = Math.max(start, from);
    const b = Math.min(start + step - 1, to);
    let docs = 0;
    for (let y = a; y <= b; y++) docs += counts.get(y) ?? 0;
    if (docs > 0) out.push({ from: a, to: b, docs });
  }
  return out;
}

/**
 * `n` periods of whole years with about as many documents each: a cut falls after the year where the
 * running count comes closest to k/n of the whole. A year is never split, so a big year can make
 * fewer periods than asked for.
 */
export function makeEqualPeriods(counts: YearCounts, n: number, from: number, to: number): Period[] {
  const years: [number, number][] = [];
  for (let y = from; y <= to; y++) {
    const c = counts.get(y) ?? 0;
    if (c > 0) years.push([y, c]);
  }
  const cum: number[] = [];
  years.forEach(([, c], i) => cum.push((cum[i - 1] ?? 0) + c));
  const total = cum[cum.length - 1] ?? 0;
  if (total === 0 || n < 1) return [];
  // Cut after the year whose running count is closest to k/n of the whole; cuts only move forward.
  const cuts: number[] = [];
  for (let k = 1; k < n; k++) {
    const target = (total * k) / n;
    let best = -1;
    for (let i = (cuts[cuts.length - 1] ?? -1) + 1; i < years.length - 1; i++) {
      if (best < 0 || Math.abs(cum[i] - target) < Math.abs(cum[best] - target)) best = i;
      if (cum[i] > target) break;
    }
    if (best >= 0) cuts.push(best);
  }
  cuts.push(years.length - 1);
  const out: Period[] = [];
  let start = 0;
  for (const c of cuts) {
    out.push({ from: years[start][0], to: years[c][0], docs: cum[c] - (cum[start - 1] ?? 0) });
    start = c + 1;
  }
  return out;
}

export const periodLabel = (p: Period) => (p.from === p.to ? String(p.from) : `${p.from}–${p.to}`);

/** One new corpus per period: the corpus AND the years, built by the server, a few at a time. */
export async function buildPeriodCorpora(
  baseUrl: string,
  node: Record<string, unknown>,
  periods: Period[],
  onDone: (n: number) => void
): Promise<{ period: Period; corpusToken: string; size: number }[]> {
  const out: { period: Period; corpusToken: string; size: number }[] = new Array(periods.length);
  let next = 0;
  let done = 0;
  const worker = async () => {
    while (next < periods.length) {
      const i = next++;
      const p = periods[i];
      const { data } = await buildCorpusRequest(baseUrl, { query: { and: [node, { k: 'year', from: p.from, to: p.to }] } });
      out[i] = { period: p, corpusToken: data.corpusToken, size: data.size };
      onDone(++done);
    }
  };
  await Promise.all([worker(), worker(), worker()]);
  return out;
}
