import React, { useMemo } from 'react';
import { ParsedQuery } from '../api';
import { UiStrings } from '../i18n';
import { CompareCorpus, CompareTrend, compareKey } from '../compare';
import { useThemedColor } from '../chartTheme';
import type { TrendPeriods } from '../trendPeriods';

export type HeatMode = 'time' | 'total';

/** Which dimension is outermost: groups of corpora under each expression, or of expressions under each corpus. */
export type HeatOuter = 'word' | 'corpus';

interface Props {
  t: UiStrings;
  mode: HeatMode;
  outer: HeatOuter;
  list: ParsedQuery[];
  corpora: CompareCorpus[];
  trends: Record<string, CompareTrend>;
  /** Dated trends (month, week, day): each row's `year` is an index into these periods. */
  periods?: TrendPeriods | null;
}

/** Bin widths tried in turn, so a span of years gets at most this many columns. */
const BIN_SIZES = [1, 2, 5, 10, 25, 50];
const MAX_COLS = 80;

const fmt = (v: number) =>
  v.toLocaleString('nb-NO', { maximumFractionDigits: v >= 100 ? 0 : v >= 10 ? 1 : 2 });

/**
 * Colour strength for a value in [0, 1]: square root, so low frequencies still show next to a peak.
 * The cell colour is mixed from the surface towards --heat-high, so it follows the theme.
 */
const strength = (v: number, max: number) => (max > 0 ? Math.sqrt(Math.max(0, v) / max) : 0);
const cellBg = (s: number) => `color-mix(in oklab, var(--heat-high) ${Math.round(s * 100)}%, var(--surface))`;

/**
 * The comparison as colour instead of height: per million words for every expression × corpus, either over time
 * (one row per pair, one column per year or group of years) or for the whole period (expressions × corpora).
 */
export function CompareHeatmap({ t, mode, outer, list, corpora, trends, periods }: Props) {
  const themed = useThemedColor();

  const time = useMemo(() => {
    let minY = Infinity;
    let maxY = -Infinity;
    for (const tr of Object.values(trends)) {
      for (const r of tr.rows) {
        if ((r.tokens ?? 0) > 0) {
          minY = Math.min(minY, r.year);
          maxY = Math.max(maxY, r.year);
        }
      }
    }
    if (!Number.isFinite(minY)) return null;
    const span = maxY - minY + 1;
    const bin = BIN_SIZES.find((b) => Math.ceil(span / b) <= MAX_COLS) ?? 100;
    const start = Math.floor(minY / bin) * bin;
    const cols: number[] = [];
    for (let y = start; y <= maxY; y += bin) cols.push(y);
    const cell = (tr: CompareTrend | undefined) => {
      const hits = new Array(cols.length).fill(0);
      const tokens = new Array(cols.length).fill(0);
      for (const r of tr?.rows ?? []) {
        if (r.year < start || r.year > maxY) continue;
        const k = Math.floor((r.year - start) / bin);
        hits[k] += r.total ?? 0;
        tokens[k] += r.tokens ?? 0;
      }
      return cols.map((_, k) => (tokens[k] > 0 ? { pm: (hits[k] / tokens[k]) * 1e6, hits: hits[k] } : null));
    };
    const cellsByPair = new Map<string, ReturnType<typeof cell>>();
    list.forEach((_, i) => corpora.forEach((c) => cellsByPair.set(compareKey(i, c.id), cell(trends[compareKey(i, c.id)]))));
    // One scale per group, shared by its rows, so the rows inside a group compare directly.
    const groups =
      outer === 'word'
        ? list.map((p, i) => ({
            key: `w${i}-${p.raw}`,
            label: `«${p.raw}»`,
            corpus: undefined as CompareCorpus | undefined,
            members: corpora.map((c) => ({ key: c.id, corpus: c, expr: p.raw, cells: cellsByPair.get(compareKey(i, c.id))! })),
          }))
        : corpora.map((c) => ({
            key: `c${c.id}`,
            label: c.label,
            corpus: c as CompareCorpus | undefined,
            members: list.map((p, i) => ({ key: `${i}-${p.raw}`, corpus: c, expr: p.raw, cells: cellsByPair.get(compareKey(i, c.id))! })),
          }));
    const withMax = groups.map((g) => ({
      ...g,
      max: Math.max(0, ...g.members.flatMap((m) => m.cells.map((x) => x?.pm ?? 0))),
    }));
    return { cols, bin, groups: withMax, maxY };
  }, [trends, list, corpora, outer]);

  const total = useMemo(
    () =>
      list.map((p, i) => {
        const vals = corpora.map((c) => {
          const tr = trends[compareKey(i, c.id)];
          if (!tr) return null;
          let hits = 0;
          let tokens = 0;
          for (const r of tr.rows) {
            hits += r.total ?? 0;
            tokens += r.tokens ?? 0;
          }
          return tokens > 0 ? { pm: (hits / tokens) * 1e6, hits } : null;
        });
        const max = Math.max(0, ...vals.map((v) => v?.pm ?? 0));
        return { p, vals, max };
      }),
    [trends, list, corpora]
  );

  const swatch = (c: CompareCorpus) => (
    <span className="compare-swatch" style={{ background: themed(c.color) }} aria-hidden="true" />
  );

  if (mode === 'total') {
    // Rows are the outer dimension; the colour is scaled per row.
    const byWord = outer === 'word';
    const rowsT = byWord
      ? total.map(({ p, vals, max }) => ({ key: p.raw, head: <>{p.raw}</>, vals, max, expr: (_j: number) => p.raw, corpus: (j: number) => corpora[j].label }))
      : corpora.map((c, j) => {
          const vals = total.map((r) => r.vals[j]);
          return {
            key: c.id,
            head: (
              <>
                {swatch(c)}
                {c.label}
              </>
            ),
            vals,
            max: Math.max(0, ...vals.map((v) => v?.pm ?? 0)),
            expr: (k: number) => list[k].raw,
            corpus: (_k: number) => c.label,
          };
        });
    const colHeads = byWord
      ? corpora.map((c) => (
          <th key={c.id} scope="col">
            {swatch(c)}
            {c.label}
          </th>
        ))
      : list.map((p, i) => (
          <th key={`${i}-${p.raw}`} scope="col">
            {p.raw}
          </th>
        ));
    return (
      <figure className="chart-figure compare-heat">
        <div className="table-wrapper compare-heat-total-wrap">
          <table className="compare-heat-total">
            <thead>
              <tr>
                <th scope="col">{byWord ? t.compareHeatExpr : t.compareHeatCorpus}</th>
                {colHeads}
              </tr>
            </thead>
            <tbody>
              {rowsT.map((r) => (
                <tr key={r.key}>
                  <th scope="row">{r.head}</th>
                  {r.vals.map((v, j) => {
                    const st = v ? strength(v.pm, r.max) : 0;
                    return (
                      <td
                        key={j}
                        className={st > 0.62 ? 'is-strong' : undefined}
                        style={v ? { background: cellBg(st) } : undefined}
                        title={v ? t.compareHeatCell(r.expr(j), r.corpus(j), '', v.pm, v.hits) : undefined}
                      >
                        {v ? fmt(v.pm) : '–'}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <figcaption className="muted compare-heat-note">{t.compareHeatTotalNote(outer)}</figcaption>
      </figure>
    );
  }

  if (!time) return null;
  const { cols, bin, groups, maxY } = time;
  const dated = !!periods && periods.bucket !== 'year';
  const name = (y: number) => (dated ? (periods?.dates[y] ?? '') : String(y));
  const colLabel = (y: number) => (bin === 1 ? name(y) : `${name(y)}–${name(Math.min(y + bin - 1, maxY))}`);
  // Dates are wider than years: a label on every fourth tick of the years' spacing.
  const tickEvery = Math.max(1, Math.round(10 / bin)) * (bin >= 10 ? 1 : bin === 5 ? 2 : 1) * (dated ? 4 : 1);
  // Every element gets an explicit grid row: the group name spans its rows, and a thin gap separates groups.
  let row = 1;
  const placed = groups.map((g) => {
    const first = row;
    row += g.members.length;
    const out = { g, first };
    row += 1; // gap
    return out;
  });
  const tickRow = row;
  return (
    <figure className="chart-figure compare-heat">
      <div
        className="compare-heat-grid"
        style={{ gridTemplateColumns: `auto auto repeat(${cols.length}, minmax(2px, 1fr))` }}
        role="table"
        aria-label={t.compareLayoutHeatmap}
      >
        {placed.map(({ g, first }) => (
          <React.Fragment key={g.key}>
            <div
              className="compare-heat-group"
              role="rowheader"
              title={g.label}
              style={{ gridColumn: 1, gridRow: `${first} / span ${g.members.length}` }}
            >
              {g.corpus ? swatch(g.corpus) : null}
              <span>{g.label}</span>
            </div>
            {g.members.map((m, r) => (
              <React.Fragment key={m.key}>
                <div
                  className="compare-heat-label"
                  role="rowheader"
                  title={outer === 'word' ? m.corpus.label : m.expr}
                  style={{ gridColumn: 2, gridRow: first + r }}
                >
                  {outer === 'word' ? swatch(m.corpus) : null}
                  <span>{outer === 'word' ? m.corpus.label : m.expr}</span>
                </div>
                {m.cells.map((x, k) => (
                  <div
                    key={k}
                    role="cell"
                    className={x ? 'compare-heat-cell' : 'compare-heat-cell is-empty'}
                    style={{
                      gridColumn: k + 3,
                      gridRow: first + r,
                      ...(x ? { background: cellBg(strength(x.pm, g.max)) } : {}),
                    }}
                    title={x ? t.compareHeatCell(m.expr, m.corpus.label, colLabel(cols[k]), x.pm, x.hits) : undefined}
                  />
                ))}
              </React.Fragment>
            ))}
            <div className="compare-heat-gap" aria-hidden="true" style={{ gridColumn: '1 / -1', gridRow: first + g.members.length }} />
          </React.Fragment>
        ))}
        {cols.map((y, k) => (
          <div key={y} className="compare-heat-tick" aria-hidden="true" style={{ gridColumn: k + 3, gridRow: tickRow }}>
            {k % tickEvery === 0 ? name(y) : ''}
          </div>
        ))}
      </div>
      <figcaption className="muted compare-heat-note">{t.compareHeatTimeNote(bin, outer, dated && periods ? t.trendBucketPlural[periods.bucket as 'month' | 'week' | 'day'] : undefined)}</figcaption>
    </figure>
  );
}
