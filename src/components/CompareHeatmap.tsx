import React, { useMemo } from 'react';
import { ParsedQuery } from '../api';
import { UiStrings } from '../i18n';
import { CompareCorpus, CompareTrend, compareKey } from '../compare';
import { useThemedColor } from '../chartTheme';

export type HeatMode = 'time' | 'total';

interface Props {
  t: UiStrings;
  mode: HeatMode;
  list: ParsedQuery[];
  corpora: CompareCorpus[];
  trends: Record<string, CompareTrend>;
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
export function CompareHeatmap({ t, mode, list, corpora, trends }: Props) {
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
    const rows = list.map((p, i) => {
      const perCorpus = corpora.map((c) => ({ c, cells: cell(trends[compareKey(i, c.id)]), ready: !!trends[compareKey(i, c.id)] }));
      // One scale per expression, shared by its corpora, so the rows under it compare directly.
      const max = Math.max(0, ...perCorpus.flatMap((r) => r.cells.map((x) => x?.pm ?? 0)));
      return { p, perCorpus, max };
    });
    return { cols, bin, rows, maxY };
  }, [trends, list, corpora]);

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
    return (
      <figure className="chart-figure compare-heat">
        <div className="table-wrapper compare-heat-total-wrap">
          <table className="compare-heat-total">
            <thead>
              <tr>
                <th scope="col">{t.compareHeatExpr}</th>
                {corpora.map((c) => (
                  <th key={c.id} scope="col">
                    {swatch(c)}
                    {c.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {total.map(({ p, vals, max }, i) => (
                <tr key={`${i}-${p.raw}`}>
                  <th scope="row">{p.raw}</th>
                  {vals.map((v, j) => {
                    const s = v ? strength(v.pm, max) : 0;
                    return (
                      <td
                        key={corpora[j].id}
                        className={s > 0.62 ? 'is-strong' : undefined}
                        style={v ? { background: cellBg(s) } : undefined}
                        title={v ? t.compareHeatCell(p.raw, corpora[j].label, '', v.pm, v.hits) : undefined}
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
        <figcaption className="muted compare-heat-note">{t.compareHeatTotalNote}</figcaption>
      </figure>
    );
  }

  if (!time) return null;
  const { cols, bin, rows, maxY } = time;
  const colLabel = (y: number) => (bin === 1 ? String(y) : `${y}–${Math.min(y + bin - 1, maxY)}`);
  const tickEvery = Math.max(1, Math.round(10 / bin)) * (bin >= 10 ? 1 : bin === 5 ? 2 : 1);
  return (
    <figure className="chart-figure compare-heat">
      <div
        className="compare-heat-grid"
        style={{ gridTemplateColumns: `minmax(9rem, 14rem) repeat(${cols.length}, minmax(3px, 1fr))` }}
        role="table"
        aria-label={t.compareLayoutHeatmap}
      >
        {rows.map(({ p, perCorpus, max }, i) => (
          <React.Fragment key={`${i}-${p.raw}`}>
            <div className="compare-heat-expr" role="rowheader" style={{ gridColumn: `1 / span ${cols.length + 1}` }}>
              «{p.raw}»
            </div>
            {perCorpus.map(({ c, cells }) => (
              <React.Fragment key={c.id}>
                <div className="compare-heat-label" role="rowheader" title={c.label}>
                  {swatch(c)}
                  <span>{c.label}</span>
                </div>
                {cells.map((x, k) => (
                  <div
                    key={k}
                    role="cell"
                    className={x ? 'compare-heat-cell' : 'compare-heat-cell is-empty'}
                    style={x ? { background: cellBg(strength(x.pm, max)) } : undefined}
                    title={x ? t.compareHeatCell(p.raw, c.label, colLabel(cols[k]), x.pm, x.hits) : undefined}
                  />
                ))}
              </React.Fragment>
            ))}
          </React.Fragment>
        ))}
        <div aria-hidden="true" />
        {cols.map((y, k) => (
          <div key={y} className="compare-heat-tick" aria-hidden="true">
            {k % tickEvery === 0 ? y : ''}
          </div>
        ))}
      </div>
      <figcaption className="muted compare-heat-note">{t.compareHeatTimeNote(bin)}</figcaption>
    </figure>
  );
}
