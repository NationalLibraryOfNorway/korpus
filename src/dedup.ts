import { BookMetadataRow, buildCorpusRequest, fetchMetadata } from './api';

/**
 * Dedup, the first peptide: the same book once. Two levels, by identity only (no fuzzy titles yet):
 *  1. the same URN under several dhlabids (scanned or OCR'd again): the latest OCR is kept;
 *  2. the same author and title in several editions: the newest (or the oldest) edition is kept.
 * The corpus' metadata is read in slices of at most 1,000 books (the /metadata limit): by years,
 * halved until a slice fits, and a single year too large by Dewey prefix.
 */

/** Larger corpora take too many calls from the browser; a server-side dedup would do them at once. */
export const DEDUP_MAX = 50000;
const META_MAX = 1000;
const FIELDS = ['urn', 'title', 'authors', 'year', 'ocr_timestamp'];
const PARALLEL = 4;

export type DedupRow = BookMetadataRow & { ocr_timestamp?: number };

export interface DedupGroup {
  title: string;
  authors: string;
  /** Years of the editions, oldest first. */
  years: number[];
  kept: DedupRow;
  dropped: number;
}

export interface DedupResult {
  before: number;
  after: number;
  kept: number[];
  /** Books removed as the same URN again. */
  sameUrn: number;
  /** Books removed as another edition. */
  editions: number;
  /** Edition groups, the largest first. */
  groups: DedupGroup[];
  /** Books in slices that could not be read (a slice too large even by Dewey). */
  unread: number;
}

export interface DedupOptions {
  editions: boolean;
  keep: 'newest' | 'oldest';
}

/** Lower case, letters and digits only, single spaces: identical up to case and punctuation. */
const norm = (s: unknown) =>
  String(s ?? '')
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** Reads the metadata of every book in the corpus (by its token), in slices of at most 1,000. */
export async function readCorpusMetadata(
  baseUrl: string,
  token: string,
  size: number,
  onProgress: (read: number) => void,
  signal: AbortSignal
): Promise<{ rows: DedupRow[]; unread: number }> {
  const rows: DedupRow[] = [];
  let unread = 0;
  const base = { token };
  const read = async (t: string) => {
    const { data } = await fetchMetadata(baseUrl, { corpusToken: t, fields: FIELDS }, signal);
    rows.push(...(data.rows as DedupRow[]));
    onProgress(rows.length);
  };
  if (size <= META_MAX) {
    await read(token);
    return { rows, unread };
  }
  const count = async (parts: Record<string, unknown>[]) => {
    if (signal.aborted) throw new DOMException('aborted', 'AbortError');
    const { data } = await buildCorpusRequest(baseUrl, { query: { and: [base, ...parts] } });
    return data;
  };
  // A queue of slices, worked by a few at a time.
  type Slice = { parts: Record<string, unknown>[]; split: () => Slice[] | null };
  const byDdc = (year: Record<string, unknown>, prefix: string): Slice[] => {
    const next = (d: string) => (prefix.length === 3 ? `${prefix}.${d}` : `${prefix}${d}`);
    const kids = Array.from({ length: 10 }, (_, d) => next(String(d)));
    const own = prefix ? [{ k: 'ddc', prefix }] : [];
    const out: Slice[] = kids.map((p) => ({
      parts: [year, { k: 'ddc', prefix: p }],
      split: () => (p.replace('.', '').length < 6 ? byDdc(year, p) : null),
    }));
    // Books in this prefix (or without any Dewey) that none of the children take.
    out.push({
      parts: [year, ...own, { not: { or: kids.map((p) => ({ k: 'ddc', prefix: p })) } }],
      split: () => null,
    });
    return out;
  };
  const byYears = (from: number, to: number): Slice => {
    const year = { k: 'year', from, to };
    return {
      parts: [year],
      split: () => {
        if (from < to) {
          const mid = Math.floor((from + to) / 2);
          return [byYears(from, mid), byYears(mid + 1, to)];
        }
        return byDdc(year, '');
      },
    };
  };
  const queue: Slice[] = [byYears(1400, 2100)];
  // A few workers take slices from the queue; a slice too large goes back in as smaller ones.
  // A worker with an empty queue waits while others still work, since they may add slices.
  let busy = 0;
  const worker = async () => {
    for (;;) {
      const s = queue.shift();
      if (!s) {
        if (busy === 0) return;
        await new Promise((r) => setTimeout(r, 25));
        continue;
      }
      busy++;
      try {
        const c = await count(s.parts);
        if (c.size === 0) continue;
        if (c.size <= META_MAX) {
          await read(c.corpusToken);
          continue;
        }
        const more = s.split();
        if (more) queue.push(...more);
        else unread += c.size;
      } finally {
        busy--;
      }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  return { rows, unread };
}

/** The books to keep: one per URN, and with editions on, one per author and title. */
export function dedupRows(rows: DedupRow[], opts: DedupOptions, unread = 0): DedupResult {
  // 1. The same URN: the latest OCR, then the highest dhlabid.
  const byUrn = new Map<string, DedupRow>();
  const noUrn: DedupRow[] = [];
  for (const r of rows) {
    if (!r.urn) {
      noUrn.push(r);
      continue;
    }
    const cur = byUrn.get(r.urn);
    const later = (a: DedupRow, b: DedupRow) =>
      (a.ocr_timestamp ?? 0) - (b.ocr_timestamp ?? 0) || a.dhlabid - b.dhlabid;
    if (!cur || later(r, cur) > 0) byUrn.set(r.urn, r);
  }
  const once = [...byUrn.values(), ...noUrn];
  const sameUrn = rows.length - once.length;
  if (!opts.editions) {
    return { before: rows.length, after: once.length, kept: once.map((r) => r.dhlabid), sameUrn, editions: 0, groups: [], unread };
  }
  // 2. The same author and title. Books without an author or a title are never grouped: titles such as
  // «Dikt» or a yearbook's name stand for many different books.
  const byWork = new Map<string, DedupRow[]>();
  const alone: DedupRow[] = [];
  for (const r of once) {
    const a = norm(r.authors);
    const tt = norm(r.title);
    if (!a || !tt) {
      alone.push(r);
      continue;
    }
    const k = `${a}|${tt}`;
    const g = byWork.get(k);
    if (g) g.push(r);
    else byWork.set(k, [r]);
  }
  const kept: DedupRow[] = [...alone];
  const groups: DedupGroup[] = [];
  for (const g of byWork.values()) {
    const sorted = [...g].sort((x, y) => (x.year ?? 0) - (y.year ?? 0) || x.dhlabid - y.dhlabid);
    const keep = opts.keep === 'newest' ? sorted[sorted.length - 1] : sorted[0];
    kept.push(keep);
    if (g.length > 1) {
      groups.push({
        title: String(keep.title ?? ''),
        authors: String(keep.authors ?? ''),
        years: sorted.map((r) => r.year ?? 0),
        kept: keep,
        dropped: g.length - 1,
      });
    }
  }
  groups.sort((x, y) => y.dropped - x.dropped || x.title.localeCompare(y.title));
  return {
    before: rows.length,
    after: kept.length,
    kept: kept.map((r) => r.dhlabid),
    sameUrn,
    editions: once.length - kept.length,
    groups,
    unread,
  };
}
