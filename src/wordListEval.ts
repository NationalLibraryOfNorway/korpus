/**
 * Collocations evaluated against a word list (Lars 2026-12-25): which of the list's entries are among
 * the collocates, how high they stand, and, for a weighted list, how well the list's weights agree
 * with the measure. An entry counts as found when one of its single-word forms is a collocate; its
 * rank is the best rank among its forms. Phrases and search expressions cannot be collocates and are
 * left out.
 */

import { entryForms, WordList } from './wordLists';

export interface ListLookup {
  /** Word (lower case when folded) → index of the entry it belongs to. */
  byWord: Map<string, number>;
  labels: string[];
  weights: (number | null)[];
  fold: boolean;
}

export function listLookup(list: WordList, fold: boolean): ListLookup {
  const byWord = new Map<string, number>();
  const labels: string[] = [];
  const weights: (number | null)[] = [];
  for (const e of list.entries) {
    if (e.expr) continue;
    const forms = entryForms(e)
      .map((f) => f.trim())
      .filter((f) => f && !/\s/.test(f));
    if (forms.length === 0) continue;
    const i = labels.length;
    labels.push(e.label);
    weights.push(e.weight ?? null);
    for (const f of forms) {
      const k = fold ? f.toLowerCase() : f;
      if (!byWord.has(k)) byWord.set(k, i);
    }
  }
  return { byWord, labels, weights, fold };
}

export const onList = (lookup: ListLookup | null, word: string): boolean =>
  Boolean(lookup && lookup.byWord.has(lookup.fold ? word.toLowerCase() : word));

export interface ListEval {
  /** Entries that can be collocates (single words). */
  entries: number;
  /** Entries found anywhere among the collocates. */
  found: number;
  /** Entries among the first k collocates. */
  inTop: number;
  k: number;
  /** Share of the first k collocates that are on the list. */
  precision: number;
  /** Share of the list's entries among the first k collocates. */
  recall: number;
  /** Median rank of the found entries (1 = first). */
  medianRank: number | null;
  /** Weighted lists: the share of the list's weight among the first k. */
  weightCoverage: number | null;
  /** Weighted lists: Spearman's rank correlation of list weight and measure over the found entries (n ≥ 3). */
  spearman: number | null;
  spearmanN: number;
  /** Entries not among the collocates, in list order. */
  missing: string[];
}

function ranks(values: number[]): number[] {
  const order = values.map((v, i) => [v, i] as const).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(values.length);
  for (let i = 0; i < order.length; ) {
    let j = i;
    while (j + 1 < order.length && order[j + 1][0] === order[i][0]) j++;
    const r = (i + j) / 2 + 1;
    for (let m = i; m <= j; m++) out[order[m][1]] = r;
    i = j + 1;
  }
  return out;
}

function spearman(a: number[], b: number[]): number | null {
  if (a.length < 3) return null;
  const ra = ranks(a);
  const rb = ranks(b);
  const mean = (ra.length + 1) / 2;
  let num = 0;
  let da = 0;
  let db = 0;
  for (let i = 0; i < ra.length; i++) {
    num += (ra[i] - mean) * (rb[i] - mean);
    da += (ra[i] - mean) ** 2;
    db += (rb[i] - mean) ** 2;
  }
  return da > 0 && db > 0 ? num / Math.sqrt(da * db) : null;
}

/**
 * `words` are the collocates in the order shown (strongest first); `measure` gives the value the
 * weights are compared with (null where the row has none).
 */
export function evaluateList(
  lookup: ListLookup,
  words: string[],
  k: number,
  measure: (index: number) => number | null
): ListEval {
  const best = new Map<number, number>();
  let topOnList = 0;
  words.forEach((w, i) => {
    const e = lookup.byWord.get(lookup.fold ? w.toLowerCase() : w);
    if (e === undefined) return;
    if (i < k) topOnList++;
    if (!best.has(e)) best.set(e, i);
  });
  const entries = lookup.labels.length;
  const rankList = [...best.values()].sort((a, b) => a - b);
  const inTop = rankList.filter((r) => r < k).length;
  const shown = Math.min(k, words.length);
  const weighted = lookup.weights.some((w) => w != null);
  let weightCoverage: number | null = null;
  let rho: number | null = null;
  let rhoN = 0;
  if (weighted) {
    const total = lookup.weights.reduce<number>((a, w) => a + Math.abs(w ?? 0), 0);
    let top = 0;
    const ws: number[] = [];
    const ms: number[] = [];
    for (const [e, r] of best) {
      const w = lookup.weights[e];
      if (w == null) continue;
      if (r < k) top += Math.abs(w);
      const m = measure(r);
      if (m != null && Number.isFinite(m)) {
        ws.push(w);
        ms.push(m);
      }
    }
    weightCoverage = total > 0 ? top / total : null;
    rho = spearman(ws, ms);
    rhoN = ws.length;
  }
  return {
    entries,
    found: best.size,
    inTop,
    k,
    precision: shown > 0 ? topOnList / shown : 0,
    recall: entries > 0 ? inTop / entries : 0,
    medianRank: rankList.length ? rankList[Math.floor((rankList.length - 1) / 2)] + 1 : null,
    weightCoverage,
    spearman: rho,
    spearmanN: rhoN,
    missing: lookup.labels.filter((_, i) => !best.has(i)),
  };
}
