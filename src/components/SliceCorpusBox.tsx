import React, { useState } from 'react';
import { DialogPanel } from './DialogPanel';
import { UiStrings } from '../i18n';
import type { TrendBucket } from '../api';

/**
 * «Korpus av utsnittet» (Lars 2026-12-26): the span on show in a zoomed trend, made a corpus at once,
 * so a peak can be looked into with collocations, concordance or documents. By default only the
 * documents with hits on the expressions on show (hidden lines left out, several lines as an OR);
 * or every document in the span. App builds it (`makeSliceCorpus`) and only saves it under the corpus in
 * use: nothing is searched, and the view stays (Lars 2026-12-26).
 */
export interface SliceRequest {
  /** First and last day of the span on show (years run 1 January to 31 December). */
  from: string;
  to: string;
  bucket: TrendBucket;
  /** The span as the axis writes it, for the name. */
  spanLabel: string;
  /** The expressions on show (their `raw`). */
  queries: string[];
  onlyHits: boolean;
  name: string;
}

export const SliceCorpusBox: React.FC<{
  t: UiStrings;
  corpusLabel: string;
  span: Omit<SliceRequest, 'onlyHits' | 'name'>;
  make: (r: SliceRequest) => Promise<{ label: string; size: number }>;
  onClose: () => void;
}> = ({ t, corpusLabel, span, make, onClose }) => {
  const [onlyHits, setOnlyHits] = useState(span.queries.length > 0);
  const exprs = span.queries.map((q) => `«${q}»`).join(', ');
  const defaultName = onlyHits && exprs ? `${corpusLabel} · ${exprs} · ${span.spanLabel}` : `${corpusLabel} · ${span.spanLabel}`;
  const [name, setName] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<{ label: string; size: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    setError(null);
    try {
      setDone(await make({ ...span, onlyHits, name: (name ?? defaultName).trim() || defaultName }));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <DialogPanel title={t.sliceTitle(span.spanLabel)} closeLabel={t.closeBtn} onClose={onClose} className="slice-corpus-box">
      <fieldset className="slice-choice">
        <legend className="visually-hidden">{t.sliceWhat}</legend>
        <label>
          <input type="radio" name="slice-what" checked={onlyHits} disabled={span.queries.length === 0} onChange={() => setOnlyHits(true)} />{' '}
          {t.sliceOnlyHits(exprs || '–')}
        </label>
        <label>
          <input type="radio" name="slice-what" checked={!onlyHits} onChange={() => setOnlyHits(false)} /> {t.sliceAllDocs}
        </label>
      </fieldset>
      <p className="muted slice-note">{onlyHits ? t.sliceHitsNote : t.sliceAllNote}</p>
      <label className="field-stack slice-name">
        {t.sliceName}
        <input value={name ?? defaultName} onChange={(e) => setName(e.target.value)} />
      </label>
      {error && <p className="error-text">{error}</p>}
      {done && (
        <p className="slice-done" role="status">
          {t.sliceDone(done.label, done.size.toLocaleString('nb-NO'))}
        </p>
      )}
      <div className="slice-actions">
        {done ? (
          <button type="button" className="btn-secondary" onClick={onClose}>
            {t.closeBtn}
          </button>
        ) : (
          <button type="button" className="btn-primary" disabled={busy} onClick={() => void run()}>
            {busy ? t.sliceMaking : t.sliceMake}
          </button>
        )}
      </div>
    </DialogPanel>
  );
};
