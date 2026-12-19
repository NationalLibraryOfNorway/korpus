import React, { useEffect, useMemo, useState } from 'react';
import { buildCorpusRequest, normalizeAuthorName } from '../api';
import { DEDUP_MAX, DedupRow, dedupRows, readCorpusMetadata } from '../dedup';
import { UiStrings } from '../i18n';
import type { MapNode } from './CorpusMap';

/**
 * Peptides: small tools that do something to a corpus. They stand in a dock on the corpus map;
 * a corpus is dragged onto one (or one onto a corpus), a small dialog shows what it will do,
 * and OK makes a new corpus under the old one. The first is dedup.
 */

const fmt = (n: number) => n.toLocaleString('nb-NO');

/** An urchin: a round body with spikes, a little angular, so it does not read as a corpus card. */
export const PeptideIcon: React.FC<{ size?: number }> = ({ size = 30 }) => {
  const spikes = 12;
  const c = 20;
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const r = i % 2 ? 11 : 18;
    pts.push(`${(c + Math.cos(a) * r).toFixed(1)},${(c + Math.sin(a) * r).toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="peptide-icon">
      <polygon points={pts.join(' ')} />
      <circle cx={c} cy={c} r={7} />
    </svg>
  );
};

/** What dedup is and does, shown on a click on the peptide. */
export const PeptideStory: React.FC<{ t: UiStrings; onClose: () => void }> = ({ t, onClose }) => (
  <div className="corpus-map-peptide-story" role="dialog" aria-label={t.peptideDedupName}>
    <div className="corpus-map-combine-head">
      <strong>
        <PeptideIcon size={18} /> {t.peptideDedupName}
      </strong>
      <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
        ×
      </button>
    </div>
    {t.peptideDedupAbout.map((p, i) => (
      <p key={i}>{p}</p>
    ))}
  </div>
);

/** The dialog after a corpus and dedup have met: reads the corpus, shows what goes, and makes the new one. */
export const DedupBox: React.FC<{
  t: UiStrings;
  baseUrl: string;
  node: MapNode;
  onCreate: (c: { label: string; corpusToken: string; size: number }) => void;
  onClose: () => void;
}> = ({ t, baseUrl, node, onCreate, onClose }) => {
  const corpus = node.choice.corpus;
  const books = node.choice.doctype.length > 0 && node.choice.doctype.every((d) => d === 'digibok');
  const token = corpus.enabled ? corpus.corpusToken : null;
  const tooLarge = corpus.size > DEDUP_MAX || !token;
  const [rows, setRows] = useState<DedupRow[] | null>(null);
  const [unread, setUnread] = useState(0);
  const [read, setRead] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [editions, setEditions] = useState(true);
  const [keep, setKeep] = useState<'newest' | 'oldest'>('newest');
  const [name, setName] = useState(`${node.choice.label} · ${t.dedupSuffix}`);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!books || tooLarge || !token) return;
    const ac = new AbortController();
    readCorpusMetadata(baseUrl, token, corpus.size, setRead, ac.signal)
      .then((r) => {
        setRows(r.rows);
        setUnread(r.unread);
      })
      .catch((err) => {
        if (!ac.signal.aborted) setError(err instanceof Error ? err.message : String(err));
      });
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const result = useMemo(() => (rows ? dedupRows(rows, { editions, keep }, unread) : null), [rows, editions, keep, unread]);

  const make = async () => {
    if (!result) return;
    setBusy(true);
    try {
      const { data } = await buildCorpusRequest(baseUrl, { dhlabids: result.kept });
      onCreate({ label: name.trim() || `${node.choice.label} · ${t.dedupSuffix}`, corpusToken: data.corpusToken, size: data.size });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="corpus-map-combine corpus-map-dedup" role="dialog" aria-label={t.dedupTitle(node.choice.label)}>
      <div className="corpus-map-combine-head">
        <strong>
          <PeptideIcon size={18} /> {t.dedupTitle(node.choice.label)}
        </strong>
        <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>
      {!books && <p className="muted">{t.dedupBooksOnly}</p>}
      {books && tooLarge && <p className="muted">{t.dedupTooLarge(fmt(DEDUP_MAX))}</p>}
      {error && <p className="error-text">{error}</p>}
      {books && !tooLarge && !rows && !error && (
        <p className="muted" role="status">
          {t.dedupReading(fmt(read), fmt(corpus.size))}
        </p>
      )}
      {result && (
        <>
          <div className="dedup-options">
            <div className="checkbox-inline">
              <input id="dedup-editions" type="checkbox" checked={editions} onChange={(e) => setEditions(e.target.checked)} />
              <label htmlFor="dedup-editions">{t.dedupEditions}</label>
            </div>
            {editions && (
              <div className="view-switch" role="group" aria-label={t.dedupEditions}>
                {(['newest', 'oldest'] as const).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className="view-switch-btn"
                    aria-pressed={keep === k}
                    onClick={() => setKeep(k)}
                  >
                    {k === 'newest' ? t.dedupKeepNewest : t.dedupKeepOldest}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="dedup-summary" role="status">
            <strong>{t.dedupSummary(fmt(result.before), fmt(result.after))}</strong>
            <br />
            <span className="muted">
              {t.dedupSameUrn(fmt(result.sameUrn))}
              {editions && (
                <>
                  <br />
                  {t.dedupEditionsRemoved(fmt(result.editions), fmt(result.groups.length))}
                </>
              )}
            </span>
          </p>
          {editions && result.groups.length > 0 && (
            <ul className="dedup-groups">
              {result.groups.slice(0, 8).map((g) => (
                <li key={g.kept.dhlabid}>
                  <span className="dedup-group-title">{g.title}</span>
                  <span className="muted">
                    {' · '}
                    {normalizeAuthorName(g.authors)} · {t.dedupGroupYears(g.years.join(', '), g.kept.year ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          )}
          {result.unread > 0 ? (
            <p className="error-text">{t.dedupUnread(fmt(result.unread))}</p>
          ) : result.after === result.before ? (
            <p className="muted">{t.dedupNone}</p>
          ) : (
            <form
              className="corpus-map-name field-stack"
              onSubmit={(e) => {
                e.preventDefault();
                void make();
              }}
            >
              <label>
                {t.corpusMapNameLabel}
                <input value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <button type="submit" className="btn-primary" disabled={busy}>
                {t.corpusMapSave}
              </button>
            </form>
          )}
        </>
      )}
    </div>
  );
};
