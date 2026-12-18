import React, { useEffect, useState } from 'react';
import { TrendBucket } from '../api';
import { UiStrings } from '../i18n';

const BUCKETS: TrendBucket[] = ['year', 'month', 'week', 'day'];

/**
 * Newspapers can be counted per month, ISO week or day (`bucket` in year-count), between two dates.
 * Without dates the server runs from the corpus' first to its last dated paper; a span with more
 * than 20,000 periods is refused, so days call for dates.
 */
export const TrendPeriodControl: React.FC<{
  t: UiStrings;
  bucket: TrendBucket;
  dates: { from: string; to: string };
  onChange: (bucket: TrendBucket, dates: { from: string; to: string }) => void;
}> = ({ t, bucket, dates, onChange }) => {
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
            onClick={() => onChange(b, dates)}
          >
            {t.trendBucket[b]}
          </button>
        ))}
      </div>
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
