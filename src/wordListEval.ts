/**
 * Collocations evaluated against a word list (Lars 2026-12-25): which of the list's entries are among
 * the collocates, how high they stand, and, for a weighted list, how well the list's weights agree
 * with the measure. An entry counts as found when one of its single words is a collocate; its rank is
 * the best rank among them. The words of a search expression count too, without its anchor (^word) and
 * its phrases. A word may belong to several entries.
 */

import { parseSearchQuery } from './api';
import { entryForms, WordEntry, WordList } from './wordLists';

export interface ListLookup {
  /** Word (lower case when folded) → indexes of the entries it belongs to. */
  byWord: Map<string, number[]>;
  /** Forms with a wildcard (aksje*). */
  patterns: { re: RegExp; entry: number }[];
  labels: string[];
  weights: (number | null)[];
  fold: boolean;
}

/** The single words of an entry that can stand among the collocates. */
export function entryWords(e: WordEntry): string[] {
  let words = entryForms(e);
  if (e.expr) {
    const p = parseSearchQuery(e.expr, 5, true);
    if (p.parseError || p.matchMode === 'sequence') return [];
    words = (p.termGroups ?? p.terms.map((w) => [w])).flat().filter((w) => !w.startsWith('^') && w !== p.anchorWord);
  }
  return [...new Set(words.map((w) => w.trim()).filter((w) => w && !/\s/.test(w)))];
}

/** The list for matching; with `only`, that entry alone, each of its words as an entry of its own. */
export function listLookup(list: WordList, fold: boolean, only?: WordEntry): ListLookup {
  const byWord = new Map<string, number[]>();
  const patterns: ListLookup['patterns'] = [];
  const labels: string[] = [];
  const weights: (number | null)[] = [];
  const entries = only ? entryWords(only).map((label): WordEntry => ({ label })) : list.entries;
  for (const e of entries) {
    const words = entryWords(e);
    if (words.length === 0) continue;
    const i = labels.length;
    labels.push(e.label);
    weights.push(e.weight ?? null);
    for (const w of words) {
      const k = fold ? w.toLowerCase() : w;
      if (k.includes('*')) {
        const source = k.split('*').map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('.*');
        patterns.push({ re: new RegExp(`^${source}$`, 'u'), entry: i });
      } else {
        const at = byWord.get(k);
        if (!at) byWord.set(k, [i]);
        else if (!at.includes(i)) at.push(i);
      }
    }
  }
  return { byWord, patterns, labels, weights, fold };
}

/** The entries a collocate belongs to. */
function entriesOf(lookup: ListLookup, word: string): number[] {
  const k = lookup.fold ? word.toLowerCase() : word;
  const exact = lookup.byWord.get(k) ?? [];
  if (lookup.patterns.length === 0) return exact;
  return [...new Set([...exact, ...lookup.patterns.filter((p) => p.re.test(k)).map((p) => p.entry)])];
}

export const onList = (lookup: ListLookup | null, word: string): boolean =>
  Boolean(lookup && entriesOf(lookup, word).length > 0);

/** The list's words that the search itself looks for: the server never gives those as collocates. */
export function wordsInQuery(lookup: ListLookup, queryWords: string[]): string[] {
  return [...new Set(queryWords.map((w) => w.replace(/^\^/, '')))].filter((w) => !w.includes('*') && onList(lookup, w));
}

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
    const es = entriesOf(lookup, w);
    if (es.length === 0) return;
    if (i < k) topOnList++;
    for (const e of es) if (!best.has(e)) best.set(e, i);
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
