import React, { useEffect, useState } from 'react';
import { UiStrings } from '../i18n';
import type { TrendBucketChoice, TrendGaps } from '../trendPeriods';

const BUCKETS: TrendBucketChoice[] = ['auto', 'year', 'month', 'week', 'day'];

/**
 * Newspapers can be counted per month, ISO week or day (`bucket` in year-count), between two dates.
 * Without dates the server runs from the corpus' first to its last dated paper; a span with more
 * than 20,000 periods is refused, so days call for dates.
 */
export const TrendPeriodControl: React.FC<{
  t: UiStrings;
  bucket: TrendBucketChoice;
  dates: { from: string; to: string };
  onChange: (bucket: TrendBucketChoice, dates: { from: string; to: string }) => void;
  /** Periods with no papers: left out, or kept as gaps on a calendar axis. */
  gaps: TrendGaps;
  onGapsChange: (gaps: TrendGaps) => void;
  /** Books (or a comparison with books): only years can be counted, the rest is shown greyed out. */
  yearsOnly?: boolean;
}> = ({ t, bucket: chosen, dates, onChange, gaps, onGapsChange, yearsOnly = false }) => {
  // The newspaper choice is kept; for books the switch shows years without changing it.
  const bucket: TrendBucketChoice = yearsOnly ? 'year' : chosen;
  const [from, setFrom] = useState(dates.from);
  const [to, setTo] = useState(dates.to);
  useEffect(() => {
    setFrom(dates.from);
    setTo(dates.to);
  }, [dates.from, dates.to]);
  const changed = from !== dates.from || to !== dates.to;
  const valid = (!from && !to) || (from && to && from <= to);

  return (
    <div className="trend-period">
      <div className="view-switch" role="group" aria-label={t.trendPeriodLabel}>
        <span className="view-switch-caption muted">{t.trendPeriodLabel}</span>
        {BUCKETS.map((b) => (
          <button
            key={b}
            type="button"
            className="view-switch-btn"
            aria-pressed={bucket === b}
            disabled={yearsOnly && b !== 'year'}
            title={!yearsOnly && b === 'auto' ? t.trendAutoHint : undefined}
            onClick={() => onChange(b, dates)}
          >
            {t.trendBucket[b]}
          </button>
        ))}
      </div>
      {yearsOnly && <span className="muted trend-period-note">{t.trendYearsOnly}</span>}
      {bucket !== 'year' && (
        <div className="view-switch" role="group" aria-label={t.trendGapsLabel}>
          <span className="view-switch-caption muted">{t.trendGapsLabel}</span>
          {(['dense', 'calendar'] as TrendGaps[]).map((g) => (
            <button
              key={g}
              type="button"
              className="view-switch-btn"
              aria-pressed={gaps === g}
              title={t.trendGapsHint[g]}
              onClick={() => onGapsChange(g)}
            >
              {t.trendGaps[g]}
            </button>
          ))}
        </div>
      )}
      {bucket !== 'year' && (
        <form
          className="trend-period-dates"
          onSubmit={(e) => {
            e.preventDefault();
            if (valid) onChange(bucket, { from, to });
          }}
        >
          <label>
            {t.trendPeriodFrom}
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label>
            {t.trendPeriodTo}
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </label>
          <button type="submit" className="btn-tiny" disabled={!changed || !valid}>
            {t.trendPeriodApply}
          </button>
          <span className="muted trend-period-note">{t.trendPeriodNote}</span>
        </form>
      )}
    </div>
  );
};
