/**
 * The collocation bundle (Lars 2026-12-25): the raw numbers of a collocation run, written as one JSON
 * file, for a dedicated analysis app (and for R, Python or Excel) that needs nothing about corpora.
 * The format is versioned from the start; a reader checks `format` and `version`, and fields may be
 * added within a version but never renamed or removed. See docs/COLLOCATION_BUNDLE.md.
 *
 * A bundle holds no text from the collection: only words, counts and measures, the search
 * expression, and the corpus' name, size and token (the token is a set of document ids).
 */

import { CollocationRow, CollocationsDistResponse, ParsedQuery } from './api';
import { WordList } from './wordLists';

export const BUNDLE_FORMAT = 'neo-dhlab.collocations';
export const BUNDLE_VERSION = 1;

export interface BundleCorpus {
  label: string;
  /** Roaring token for the API (`corpusToken`); null for the whole collection. */
  corpusToken: string | null;
  size: number;
  doctype?: string[];
}

export interface BundleBlock {
  /** Stable within the bundle: «whole», «before», «after», or a part's id. */
  id: string;
  label: string;
  /** Which side of the hit the window covered. */
  side: 'both' | 'before' | 'after';
  corpus: BundleCorpus;
  /** The run's own figures, as the server gave them. */
  stats: {
    hits: number;
    books: number;
    mu0: number;
    var0?: number;
    windowTokens?: number;
    before: number;
    after: number;
    minCount: number;
    distanceMinCount: number;
    localDocs?: number;
  };
  rows: CollocationRow[];
}

export interface CollocationBundle {
  format: typeof BUNDLE_FORMAT;
  version: typeof BUNDLE_VERSION;
  created: string;
  app: { name: 'neo-dhlab'; build: string };
  query: {
    raw: string;
    terms: string[];
    termGroups?: string[][];
    matchMode?: string;
    window?: number;
    symmetric?: boolean;
  };
  settings: {
    before: number;
    after: number;
    fold: boolean;
    sampleSize: number;
    perBook: number;
    local: boolean;
    expected: boolean;
  };
  /** What G, ratio, pmi and tf-idf are measured against, when present. */
  reference: 'collection' | 'server-expected' | null;
  /** «whole» (one corpus, one or two sides) or «parts» (the parts of a family). */
  kind: 'whole' | 'parts';
  family?: { label: string };
  blocks: BundleBlock[];
  /** Word lists that went with the analysis (the one held against, if any). */
  wordLists?: WordList[];
}

export function bundleBlock(
  id: string,
  label: string,
  side: BundleBlock['side'],
  corpus: BundleCorpus,
  res: CollocationsDistResponse
): BundleBlock {
  return {
    id,
    label,
    side,
    corpus,
    stats: {
      hits: res.hits,
      books: res.books,
      mu0: res.mu0,
      var0: res.var0,
      windowTokens: res.windowTokens,
      before: res.before,
      after: res.after,
      minCount: res.minCount,
      distanceMinCount: res.distanceMinCount,
      localDocs: res.localDocs,
    },
    rows: res.rows,
  };
}

export function makeBundle(args: {
  build: string;
  parsed: ParsedQuery;
  settings: CollocationBundle['settings'];
  reference: CollocationBundle['reference'];
  kind: CollocationBundle['kind'];
  family?: string;
  blocks: BundleBlock[];
  wordLists?: WordList[];
}): CollocationBundle {
  const p = args.parsed;
  return {
    format: BUNDLE_FORMAT,
    version: BUNDLE_VERSION,
    created: new Date().toISOString(),
    app: { name: 'neo-dhlab', build: args.build },
    query: {
      raw: p.raw,
      terms: p.terms,
      termGroups: p.termGroups,
      matchMode: p.matchMode,
      window: p.window,
      symmetric: p.symmetric,
    },
    settings: args.settings,
    reference: args.reference,
    kind: args.kind,
    ...(args.family ? { family: { label: args.family } } : {}),
    blocks: args.blocks,
    ...(args.wordLists && args.wordLists.length ? { wordLists: args.wordLists } : {}),
  };
}

export function downloadBundle(b: CollocationBundle): void {
  const blob = new Blob([JSON.stringify(b)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  const name = `kollokasjoner_${b.query.raw}_${b.created.slice(0, 10)}`.replace(/[^\p{L}\p{N}_-]+/gu, '_');
  a.download = `${name}.colloc.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Reads a bundle back; null when the file is not one this version knows. */
export function readBundle(text: string): CollocationBundle | null {
  try {
    const v = JSON.parse(text);
    if (!v || v.format !== BUNDLE_FORMAT || typeof v.version !== 'number' || v.version > BUNDLE_VERSION) return null;
    if (!Array.isArray(v.blocks)) return null;
    return v as CollocationBundle;
  } catch {
    return null;
  }
}
