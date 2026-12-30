import React, { useEffect, useId, useMemo, useState } from 'react';
import {
  addReferenceMeasures,
  CollocationRow,
  CollocationsDistResponse,
  fetchCollocationsDist,
  isResponseCacheEnabled,
  ParsedQuery,
  resolveEffectiveCorpus,
} from '../api';
import { useThemedColor } from '../chartTheme';
import { COMPARE_CONCURRENCY, CompareCorpus, runPool } from '../compare';
import { downloadExcelFile } from '../excelExport';
import { UiStrings } from '../i18n';
import { evaluateList, ListLookup, onList } from '../wordListEval';
import { ListEvalLine } from './ListEvalBar';

/**
 * Collocations per part of a family (Lars 2026-12-25): one call per part, the same settings as the
 * whole, and one table with the collocates as rows and the parts as columns, coloured by the chosen
 * measure. The rows are the union of each part's strongest collocates. Sorting by spread shows the
 * words that come and go between the parts (periods: what rises and falls).
 */

export type PartMeasure = 'z' | 'share' | 'localScore' | 'g' | 'ratio';

interface PartResult {
  data: CollocationsDistResponse | null;
  error?: string;
}

const PART_CACHE = new Map<string, CollocationsDistResponse>();
const MEASURE_KEY = 'neo-dhlab-coll-part-measure';
const TOP_KEY = 'neo-dhlab-coll-part-top';

const loadMeasure = (): PartMeasure => {
  const v = localStorage.getItem(MEASURE_KEY);
  return v === 'share' || v === 'localScore' || v === 'g' || v === 'ratio' ? v : 'z';
};

function measureOf(row: CollocationRow | undefined, res: CollocationsDistResponse | null, m: PartMeasure): number | null {
  if (!row || !res) return null;
  const v =
    m === 'share'
      ? res.hits > 0
        ? (row.counts / res.hits) * 1000
        : null
      : m === 'z'
        ? row.z
        : m === 'localScore'
          ? row.localScore
          : m === 'g'
            ? row.g
            : row.ratio;
  return v != null && Number.isFinite(v) ? v : null;
}

/** What a word not among a part's collocates counts as, for spread and the small curve. */
const absentAs = (m: PartMeasure) => (m === 'ratio' ? 1 : 0);

type SortKey = { kind: 'spread' } | { kind: 'mean' } | { kind: 'word' } | { kind: 'part'; id: string };

export const CollocationsByPart: React.FC<{
  t: UiStrings;
  baseUrl: string;
  parsed: ParsedQuery;
  parts: CompareCorpus[];
  before: number;
  after: number;
  fold: boolean;
  sampleSize: number;
  perBook: number;
  local: boolean;
  /** Words to leave out (punctuation), and the table's word filter. */
  skip: (word: string) => boolean;
  /** A word list to hold each part against («Mot ordliste»), and whether only its words are shown. */
  lookup?: ListLookup | null;
  evalK?: number;
  onlyList?: boolean;
  /** Each part's run as it arrives, for the data bundle. */
  onResults?: (r: Record<string, CollocationsDistResponse>) => void;
}> = ({ t, baseUrl, parsed, parts, before, after, fold, sampleSize, perBook, local, skip, lookup = null, evalK = 50, onlyList = false, onResults }) => {
  const color = useThemedColor();
  const measureId = useId();
  const topId = useId();
  const [measure, setMeasure] = useState<PartMeasure>(loadMeasure);
  const [top, setTop] = useState<number>(() => Number(localStorage.getItem(TOP_KEY)) || 25);
  const [sort, setSort] = useState<SortKey>({ kind: 'spread' });
  const [results, setResults] = useState<Record<string, PartResult>>({});
  const [refDone, setRefDone] = useState(false);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(MEASURE_KEY, measure);
      localStorage.setItem(TOP_KEY, String(top));
    } catch {
      // not remembered
    }
  }, [measure, top]);

  /** With a word list the rare collocates are needed too. */
  const limit = lookup ? 3000 : 600;
  const partKey = parts.map((p) => p.corpus.corpusToken ?? p.id).join('|');
  useEffect(() => {
    if (!parsed || parsed.terms.length === 0 || parts.length === 0) return;
    const ctrl = new AbortController();
    const settings = JSON.stringify({
      raw: parsed.raw,
      terms: parsed.terms,
      termGroups: parsed.termGroups,
      matchMode: parsed.matchMode,
      win: parsed.window,
      sym: parsed.symmetric,
      before,
      after,
      fold,
      sampleSize,
      perBook,
      local,
      limit,
    });
    const got: Record<string, CollocationsDistResponse | null> = {};
    setResults({});
    setRefDone(false);
    setRunning(true);
    const tasks = parts.map((p) => async () => {
      const key = `${settings}|${p.corpus.corpusToken ?? p.corpus.filterIds.join(',')}`;
      try {
        let data = isResponseCacheEnabled() ? PART_CACHE.get(key) : undefined;
        if (!data) {
          const { corpus: eff } = await resolveEffectiveCorpus(baseUrl, parsed, p.corpus, ctrl.signal);
          const res = await fetchCollocationsDist(
            baseUrl,
            parsed,
            eff,
            { before, after, fold, sampleSize, perBook, limit, local },
            ctrl.signal
          );
          data = res.data;
          PART_CACHE.set(key, data);
        }
        if (ctrl.signal.aborted) return;
        got[p.id] = data;
        setResults((prev) => ({ ...prev, [p.id]: { data } }));
      } catch (err) {
        if (ctrl.signal.aborted) return;
        got[p.id] = null;
        setResults((prev) => ({ ...prev, [p.id]: { data: null, error: err instanceof Error ? err.message : String(err) } }));
      }
    });
    void (async () => {
      await runPool(tasks, Math.min(2, COMPARE_CONCURRENCY), ctrl.signal);
      if (ctrl.signal.aborted) return;
      setRunning(false);
      // G and ratio against the whole collection: one call for the words of all parts together.
      if (!fold) return;
      const ids = parts.map((p) => p.id).filter((id) => got[id]);
      const present = ids.map((id) => got[id]!);
      if (present.length === 0 || present.every((r) => r.rows.every((row) => row.g !== undefined))) {
        setRefDone(present.length > 0);
        return;
      }
      try {
        const done = await addReferenceMeasures(baseUrl, present, ctrl.signal);
        if (ctrl.signal.aborted) return;
        setResults((prev) => {
          const next = { ...prev };
          ids.forEach((id, i) => (next[id] = { data: done[i] }));
          return next;
        });
        setRefDone(true);
      } catch {
        // the other measures still stand
      }
    })();
    return () => ctrl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baseUrl, parsed, partKey, before, after, fold, sampleSize, perBook, local, limit]);

  useEffect(() => {
    if (!onResults) return;
    const out: Record<string, CollocationsDistResponse> = {};
    for (const [id, r] of Object.entries(results)) if (r.data) out[id] = r.data;
    onResults(out);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [results]);

  const measures: { key: PartMeasure; label: string }[] = [
    { key: 'z', label: t.collColZ },
    { key: 'share', label: t.collPartShare },
    ...(local ? [{ key: 'localScore' as const, label: t.collLocalScore }] : []),
    ...(fold ? [{ key: 'g' as const, label: 'Log-likelihood (G)' }, { key: 'ratio' as const, label: 'Ratio' }] : []),
  ];
  const activeMeasure = measures.some((m) => m.key === measure) ? measure : 'z';

  const hasHits = (id: string) => {
    const res = results[id]?.data;
    return Boolean(res && res.hits > 0 && res.rows.length > 0);
  };

  // One row per word: the union of every part's strongest collocates by the chosen measure.
  const table = useMemo(() => {
    const index = new Map<string, Map<string, CollocationRow>>();
    for (const p of parts) {
      const res = results[p.id]?.data;
      if (!res) continue;
      const m = new Map<string, CollocationRow>();
      for (const r of res.rows) if (!skip(r.word)) m.set(r.word, r);
      index.set(p.id, m);
    }
    const words = new Set<string>();
    for (const p of parts) {
      const res = results[p.id]?.data;
      const m = index.get(p.id);
      if (!res || !m) continue;
      if (onlyList) {
        for (const w of m.keys()) if (onList(lookup, w)) words.add(w);
        continue;
      }
      [...m.values()]
        .map((r) => [r.word, measureOf(r, res, activeMeasure)] as const)
        .filter((x): x is readonly [string, number] => x[1] != null)
        .sort((a, b) => b[1] - a[1])
        .slice(0, top)
        .forEach(([w]) => words.add(w));
    }
    const rows = [...words].map((word) => {
      const values = parts.map((p) => measureOf(index.get(p.id)?.get(word), results[p.id]?.data ?? null, activeMeasure));
      // Present but too rare for the measure (z needs 5): unknown. Absent from a part with hits: no attraction.
      // A part without hits says nothing about the word. Unknown and no-hit parts stay out of spread and mean.
      const known = values.map((v, i) => v != null || !index.get(parts[i].id)?.has(word));
      const filled = values.map((v, i) => v ?? (known[i] && hasHits(parts[i].id) ? absentAs(activeMeasure) : null));
      const nums = filled.filter((v): v is number => v != null);
      const spread = nums.length ? Math.max(...nums) - Math.min(...nums) : 0;
      const mean = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
      return { word, values, filled, known, spread, mean };
    });
    const at = (r: (typeof rows)[number]) =>
      sort.kind === 'part' ? r.values[parts.findIndex((p) => p.id === sort.id)] ?? -Infinity : 0;
    rows.sort((a, b) =>
      sort.kind === 'word'
        ? a.word.localeCompare(b.word, 'nb-NO')
        : sort.kind === 'spread'
          ? b.spread - a.spread
          : sort.kind === 'mean'
            ? b.mean - a.mean
            : at(b) - at(a)
    );
    const max = Math.max(1e-9, ...rows.flatMap((r) => r.values.filter((v): v is number => v != null && v > 0)));
    const min = activeMeasure === 'ratio' ? 1 : 0;
    return { rows, max, min };
  }, [results, parts, activeMeasure, top, sort, skip, onlyList, lookup]);

  // Column names without what all parts share («Biologi 1950–2025 · 1950–1974» → «1950–1974»).
  const shortLabel = useMemo(() => {
    const labels = parts.map((p) => p.label);
    let prefix = labels[0] ?? '';
    for (const l of labels) while (prefix && !l.startsWith(prefix)) prefix = prefix.slice(0, -1);
    const cut = prefix.lastIndexOf(' · ');
    const n = cut >= 0 && labels.every((l) => l.length > cut + 3) ? cut + 3 : 0;
    return (label: string) => label.slice(n);
  }, [parts]);

  // Each part against the word list: its collocates ordered by the chosen measure.
  const partEvals = useMemo(() => {
    if (!lookup) return [];
    return parts.flatMap((p) => {
      const res = results[p.id]?.data;
      if (!res) return [];
      const ranked = res.rows
        .filter((r) => !skip(r.word))
        .map((r) => ({ word: r.word, v: measureOf(r, res, activeMeasure) }))
        .filter((x): x is { word: string; v: number } => x.v != null)
        .sort((a, b) => b.v - a.v);
      return [
        {
          label: shortLabel(p.label),
          ev: evaluateList(
            lookup,
            ranked.map((x) => x.word),
            evalK,
            (i) => ranked[i].v
          ),
        },
      ];
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookup, parts, results, skip, activeMeasure, evalK]);

  const strength = (v: number | null) => {
    if (v == null || v <= table.min) return 0;
    return Math.sqrt((v - table.min) / Math.max(1e-9, table.max - table.min));
  };
  const digits = activeMeasure === 'share' ? 1 : activeMeasure === 'ratio' ? 2 : 1;
  const fmt = (v: number | null) => (v == null ? '·' : v.toFixed(digits));

  const doneCount = parts.filter((p) => results[p.id]).length;
  const measureLabel = measures.find((m) => m.key === activeMeasure)?.label ?? activeMeasure;

  const exportExcel = () => {
    downloadExcelFile(`kollokasjoner_per_del_${parsed.raw}`.replace(/[^\p{L}\p{N}_-]+/gu, '_'), [
      ['ord', ...parts.map((p) => p.label), 'spredning'],
      ...table.rows.map((r) => [r.word, ...r.values.map((v) => (v == null ? '' : v)), r.spread]),
    ]);
  };

  const sortBtn = (key: SortKey, label: React.ReactNode, title?: string) => {
    const on = sort.kind === key.kind && (key.kind !== 'part' || (sort.kind === 'part' && sort.id === key.id));
    return (
      <button type="button" className="th-sort-btn" title={title} aria-pressed={on} onClick={() => setSort(key)}>
        <span>{label}</span>
        <span className={on ? 'sort-indicator-active' : 'sort-indicator-muted'}>{on ? '▼' : '↕'}</span>
      </button>
    );
  };

  // The small curve: the row's value in each part, from left to right, on the table's own scale.
  const spark = (filled: (number | null)[]) => {
    const w = 64;
    const h = 16;
    const pts = filled
      .map((v, i) => (v == null ? null : `${(i / Math.max(1, filled.length - 1)) * w},${h - strength(v) * h}`))
      .filter(Boolean)
      .join(' ');
    return (
      <svg width={w} height={h} aria-hidden="true" className="coll-part-spark">
        <polyline points={pts} fill="none" stroke="currentColor" strokeWidth={1.5} />
      </svg>
    );
  };

  return (
    <div className="card-box coll-parts">
      <div className="coll-parts-head">
        <div className="field-inline">
          <label htmlFor={measureId}>{t.collPartMeasure}</label>
          <select id={measureId} value={activeMeasure} onChange={(e) => setMeasure(e.target.value as PartMeasure)}>
            {measures.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
        <div className="field-inline">
          <label htmlFor={topId}>{t.collPartTop}</label>
          <select id={topId} value={top} onChange={(e) => setTop(Number(e.target.value))}>
            {[10, 25, 50, 100].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <span className="muted coll-parts-status">
          {running ? t.collPartRunning(doneCount, parts.length) : t.collPartNote(table.rows.length, parts.length)}
          {fold && !refDone && !running && (activeMeasure === 'g' || activeMeasure === 'ratio') ? ` · ${t.collRefLoading}` : ''}
        </span>
        <button type="button" className="btn-tiny" onClick={exportExcel} disabled={table.rows.length === 0}>
          {t.downloadExcel}
        </button>
      </div>
      {partEvals.length > 0 && (
        <div className="list-eval list-eval-parts">
          {partEvals.map((r) => (
            <ListEvalLine key={r.label} t={t} label={r.label} ev={r.ev} />
          ))}
        </div>
      )}
      {(activeMeasure === 'g' || activeMeasure === 'share') && <p className="muted coll-parts-warn">{t.collPartSizeWarn(measureLabel)}</p>}
      <div className="table-wrapper coll-parts-table" tabIndex={0} role="region" aria-label={t.collPartTitle}>
        <table>
          <thead>
            <tr>
              <th scope="col">{sortBtn({ kind: 'word' }, t.collColWord)}</th>
              {parts.map((p) => (
                <th key={p.id} scope="col" className="coll-part-col" title={p.label}>
                  {sortBtn(
                    { kind: 'part', id: p.id },
                    <>
                      <span className="compare-swatch" style={{ background: color(p.color) }} aria-hidden="true" />
                      {shortLabel(p.label)}
                    </>,
                    p.label
                  )}
                  {results[p.id]?.data && !hasHits(p.id) && (
                    <span className="muted coll-part-empty" title={t.collPartEmpty}>
                      {' '}(0)
                    </span>
                  )}
                  {results[p.id]?.error && <span className="coll-part-error" title={results[p.id]!.error}>!</span>}
                  {!results[p.id] && <span className="spinner coll-part-spinner" aria-hidden="true" />}
                </th>
              ))}
              <th scope="col">{sortBtn({ kind: 'spread' }, t.collPartSpread, t.collPartSpreadTitle)}</th>
              <th scope="col">{sortBtn({ kind: 'mean' }, t.collPartMean)}</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r) => (
              <tr key={r.word}>
                <th scope="row">
                  <strong>{r.word}</strong>
                  {onList(lookup, r.word) && (
                    <span className="on-list-mark" title={t.listEvalOnListTitle}>
                      ❝
                    </span>
                  )}
                </th>
                {r.values.map((v, i) => (
                  <td
                    key={parts[i].id}
                    className="coll-part-cell"
                    style={{
                      background: `color-mix(in oklab, var(--heat-high) ${Math.round(strength(v) * 85)}%, var(--surface))`,
                      color: strength(v) > 0.6 ? 'var(--surface)' : undefined,
                    }}
                  >
                    {v == null && !r.known[i] ? '–' : fmt(v)}
                  </td>
                ))}
                <td>
                  {spark(r.filled)} {r.spread.toFixed(digits)}
                </td>
                <td>{r.mean.toFixed(digits)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
