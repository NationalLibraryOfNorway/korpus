import React, { useMemo, useState } from 'react';
import { SERIES_COLORS, useThemedColor } from '../chartTheme';
import { ToolPill } from '../PillMode';
import { ViewTileSlot } from '../ViewTileSlot';
import { CompareHeatmap, HeatMode, HeatOuter } from './CompareHeatmap';
import { ParsedQuery, TrendBucket, formatClientMs } from '../api';
import { indexPeriods, TrendGaps } from '../trendPeriods';
import { UiStrings } from '../i18n';
import { CompareCorpus, CompareCount, CompareTotals, CompareTrend, compareKey } from '../compare';
import { TrendChart, TrendSeriesItem, TrendStyleShareProvider } from './TrendChart';
import { PendingStatus } from './PendingStatus';

interface CompareViewProps {
  t: UiStrings;
  kind: 'count' | 'trend';
  list: ParsedQuery[];
  corpora: CompareCorpus[];
  counts: Record<string, CompareCount>;
  totals: Record<string, CompareTotals>;
  trends: Record<string, CompareTrend>;
  loading: boolean;
  error: string | null;
  /** The bucket the trends were counted in; month, week and day share one axis across all panels. */
  bucket?: TrendBucket;
  gaps?: TrendGaps;
  /** The period choice (newspapers only), at the top of the comparison's options. */
  periodControl?: React.ReactNode;
}

const fmt = (n: number) => n.toLocaleString('nb-NO');

/** How the trends of M corpora × N expressions are laid out. */
/** Trends draw lines (a panel per group) or a heatmap; which of words and corpora is outermost is a choice of its own. */
type CompareForm = 'lines' | 'heatmap';
const FORMS: CompareForm[] = ['lines', 'heatmap'];
const FORM_KEY = 'neo-dhlab-compare-form';
const HEAT_KEY = 'neo-dhlab-compare-heat';
const HEAT_OUTER_KEY = 'neo-dhlab-compare-heat-outer';

function useStored<T extends string>(key: string, allowed: readonly T[], fallback: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const s = localStorage.getItem(key) as T | null;
      return s && allowed.includes(s) ? s : fallback;
    } catch {
      return fallback;
    }
  });
  const set = (next: T) => {
    setV(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // private mode: the choice lasts for this page
    }
  };
  return [v, set];
}

/** The search repeated in several corpora: a count table, or one trend chart per expression with a line per corpus. */
export function CompareView({
  t,
  kind,
  list,
  corpora,
  counts,
  totals,
  trends: rawTrends,
  loading,
  error,
  bucket = 'year',
  gaps = 'dense',
  periodControl = null,
}: CompareViewProps) {
  // Dated trends on one axis for every panel: the periods where any corpus has papers («dense»), or all of them.
  // Each corpus' own periods without papers stay in as gaps, so absence is never drawn as zero.
  const { periods, trends } = useMemo(() => {
    const keys = Object.keys(rawTrends);
    const ix = indexPeriods(keys.map((k) => rawTrends[k].rows), bucket, gaps);
    if (!ix.periods) return { periods: null, trends: rawTrends };
    const next: Record<string, CompareTrend> = {};
    keys.forEach((k, j) => (next[k] = { ...rawTrends[k], rows: ix.lists[j] }));
    return { periods: ix.periods, trends: next };
  }, [rawTrends, bucket, gaps]);
  const themed = useThemedColor();
  const [form, setForm] = useStored<CompareForm>(FORM_KEY, FORMS, 'lines');
  const [heatMode, setHeatMode] = useStored<HeatMode>(HEAT_KEY, ['time', 'total'], 'time');
  const [heatOuter, setHeatOuter] = useStored<HeatOuter>(HEAT_OUTER_KEY, ['word', 'corpus'], 'word');
  const formName = (f: CompareForm) => (f === 'lines' ? t.compareLayoutLines : t.compareLayoutHeatmap);
  // One set of compare options for counts and trends: words or corpora outermost, and for trends lines or a heatmap.
  const layoutPill = (
    <ToolPill id="compare-layout" label={t.compareLayoutLabel}>
      <div className="trend-toolbar">
        {kind === 'trend' && periodControl}
        {kind === 'trend' && (
          <div className="view-switch" role="group" aria-label={t.compareLayoutLabel}>
            <span className="view-switch-caption muted">{t.compareLayoutLabel}</span>
            {FORMS.map((f) => (
              <button type="button" key={f} className="view-switch-btn" aria-pressed={form === f} onClick={() => setForm(f)}>
                {formName(f)}
              </button>
            ))}
          </div>
        )}
        <div className="view-switch" role="group" aria-label={t.compareHeatOuterLabel}>
          <span className="view-switch-caption muted">{t.compareHeatOuterLabel}</span>
          {(['word', 'corpus'] as HeatOuter[]).map((o) => (
            <button type="button" key={o} className="view-switch-btn" aria-pressed={heatOuter === o} onClick={() => setHeatOuter(o)}>
              {o === 'word' ? t.compareHeatOuterWord : t.compareHeatOuterCorpus}
            </button>
          ))}
        </div>
        {kind === 'trend' && form === 'heatmap' && (
          <div className="view-switch" role="group" aria-label={t.compareLayoutHeatmap}>
            {(['time', 'total'] as HeatMode[]).map((m) => (
              <button type="button" key={m} className="view-switch-btn" aria-pressed={heatMode === m} onClick={() => setHeatMode(m)}>
                {m === 'time' ? t.compareHeatTime : t.compareHeatTotal}
              </button>
            ))}
          </div>
        )}
      </div>
    </ToolPill>
  );
  const pendingNote = loading && <PendingStatus label={t.countingStatus} />;
  const swatchFor = (c: CompareCorpus) => (
    <span className="compare-swatch" style={{ background: themed(c.color) }} aria-hidden="true" />
  );
  return (
    <TrendStyleShareProvider>
    <div className="panel-inner compare-view">
      {layoutPill}
      {/* Trends: the view tile heads the whole comparison, above every panel and layout. */}
      {kind === 'trend' && (
        <div className="compare-trend-head">
          <ViewTileSlot />
          {form === 'heatmap' && pendingNote}
        </div>
      )}
      {error && (
        <div role="alert" className="error-banner">
          {error}
        </div>
      )}
      {/* In trends each chart's own key names the corpora, so the shared key is only for the count table. */}
      {kind === 'count' && (
      <div className="compare-key" aria-label={t.compareActiveLabel(corpora.length)}>
        {corpora.map((c) => (
          <span key={c.id} className="compare-key-item">
            <span className="compare-swatch" style={{ background: themed(c.color) }} aria-hidden="true" />
            {c.label}
          </span>
        ))}
      </div>
      )}
      {kind === 'count' && loading && <PendingStatus label={t.countingStatus} />}
      {kind === 'count' ? (
        <CountTable t={t} outer={heatOuter} list={list} corpora={corpora} counts={counts} totals={totals} loading={loading} />
      ) : form === 'heatmap' ? (
        <>
          <CompareHeatmap t={t} mode={heatMode} outer={heatOuter} list={list} corpora={corpora} trends={trends} periods={periods} />
        </>
      ) : heatOuter === 'corpus' ? (
        corpora.map((c, idx) => {
          // One chart per corpus, a line per expression in the colours the expressions have in a single trend chart.
          const series: TrendSeriesItem[] = [];
          const pending: string[] = [];
          list.forEach((p, i) => {
            const r = trends[compareKey(i, c.id)];
            if (r) {
              series.push({
                query: p.raw,
                color: SERIES_COLORS[i % SERIES_COLORS.length],
                rows: r.rows,
                countMode: r.countMode,
                clientMs: r.clientMs,
                serverMs: r.serverMs,
              });
            } else {
              pending.push(p.raw);
            }
          });
          return (
            <section key={c.id} className="compare-trend-panel" aria-label={c.label}>
              <h3 className="compare-trend-title">
                {swatchFor(c)}
                {c.label}
              </h3>
              <TrendChart t={t} seriesList={series} pendingQueries={loading ? pending : []} loading={loading && pending.length > 0} secondary={idx > 0} hideViewTile periods={periods} />
            </section>
          );
        })
      ) : (
        list.map((p, i) => {
          const idx = i;
          const series: TrendSeriesItem[] = [];
          const pending: string[] = [];
          for (const c of corpora) {
            const r = trends[compareKey(i, c.id)];
            if (r) {
              series.push({
                query: c.label,
                color: c.color,
                rows: r.rows,
                countMode: r.countMode,
                clientMs: r.clientMs,
                serverMs: r.serverMs,
              });
            } else {
              pending.push(c.label);
            }
          }
          return (
            <section key={`${i}-${p.raw}`} className="compare-trend-panel" aria-label={p.raw}>
              <h3 className="compare-trend-title">
                «{p.raw}»
              </h3>
              <TrendChart t={t} seriesList={series} pendingQueries={loading ? pending : []} loading={loading && pending.length > 0} secondary={idx > 0} hideViewTile periods={periods} />
            </section>
          );
        })
      )}
    </div>
    </TrendStyleShareProvider>
  );
}

function CountTable({
  t,
  outer,
  list,
  corpora,
  counts,
  totals,
  loading,
}: {
  t: UiStrings;
  outer: HeatOuter;
  list: ParsedQuery[];
  corpora: CompareCorpus[];
  counts: Record<string, CompareCount>;
  totals: Record<string, CompareTotals>;
  loading: boolean;
}) {
  const ppmOf = (i: number, c: CompareCorpus) => {
    const r = counts[compareKey(i, c.id)];
    const tot = totals[c.id];
    return r && tot && tot.tokens > 0 ? (r.result.total / tot.tokens) * 1e6 : null;
  };
  // Rows grouped by the outer dimension; the bars are scaled within each group.
  const groups =
    outer === 'word'
      ? list.map((p, i) => ({
          key: `w${i}`,
          head: <code>{p.raw}</code>,
          members: corpora.map((c) => ({ i, c })),
        }))
      : corpora.map((c) => ({
          key: `c${c.id}`,
          head: (
            <>
              <span className="compare-swatch" style={{ background: c.color }} aria-hidden="true" />
              {c.label}
            </>
          ),
          members: list.map((_, i) => ({ i, c })),
        }));
  return (
    <div className="table-wrapper">
      <table className="compare-count-table">
        <thead>
          <tr>
            <th scope="col">{outer === 'word' ? t.compareExprCol : t.compareCorpusCol}</th>
            <th scope="col">{outer === 'word' ? t.compareCorpusCol : t.compareExprCol}</th>
            <th scope="col" className="num">{t.compareHitsCol}</th>
            <th scope="col" className="num">{t.compareDocsCol}</th>
            <th scope="col" className="num">{t.compareCoverageCol}</th>
            <th scope="col" className="num">{t.comparePpmCol}</th>
            <th scope="col" className="num">{t.responseTimeLabel}</th>
          </tr>
        </thead>
        <tbody>
          {groups.map((g) => {
            const ppms = g.members.map(({ i, c }) => ppmOf(i, c));
            const maxPpm = Math.max(0, ...ppms.map((v) => v ?? 0));
            return g.members.map(({ i, c }, j) => {
              const r = counts[compareKey(i, c.id)];
              const tot = totals[c.id];
              const ppm = ppms[j];
              const coverage = r && tot && tot.docs > 0 ? (r.result.docs / tot.docs) * 100 : null;
              return (
                <tr key={`${g.key}|${i}|${c.id}`} className={j === 0 ? 'compare-group-start' : undefined}>
                  {j === 0 && (
                    <th scope="rowgroup" rowSpan={g.members.length}>
                      {g.head}
                    </th>
                  )}
                  <td>
                    {outer === 'word' ? (
                      <>
                        <span className="compare-swatch" style={{ background: c.color }} aria-hidden="true" />
                        {c.label}
                      </>
                    ) : (
                      <code>{list[i].raw}</code>
                    )}
                  </td>
                  <td className="num">{r ? fmt(r.result.total) : loading ? '…' : '–'}</td>
                  <td className="num">{r ? fmt(r.result.docs) : loading ? '…' : '–'}</td>
                  <td className="num">{coverage !== null ? `${coverage.toFixed(2)} %` : loading ? '…' : '–'}</td>
                  <td className="num compare-ppm-cell">
                    {ppm !== null ? (
                      <>
                        <span
                          className="compare-ppm-bar"
                          style={{ inlineSize: `${maxPpm > 0 ? (ppm / maxPpm) * 100 : 0}%`, background: c.color }}
                          aria-hidden="true"
                        />
                        <span className="compare-ppm-value">{ppm < 10 ? ppm.toFixed(2) : ppm.toFixed(1)}</span>
                      </>
                    ) : loading ? (
                      '…'
                    ) : (
                      '–'
                    )}
                  </td>
                  <td className="num">{r ? formatClientMs(r.clientMs, t.cachedMs) : ''}</td>
                </tr>
              );
            });
          })}
        </tbody>
      </table>
      <p className="muted compare-note">{t.compareCountNote}</p>
    </div>
  );
}
