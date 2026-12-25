import React, { useEffect, useMemo, useState } from 'react';
import { buildCorpusRequest, normalizeAuthorName } from '../api';
import { corpusNode } from '../compare';
import { DEDUP_MAX, DedupRow, dedupRows, readCorpusMetadata } from '../dedup';
import {
  PERIODS_MAX,
  PERIOD_PARTS,
  PERIOD_STEPS,
  Period,
  PeriodMode,
  YearCounts,
  buildPeriodCorpora,
  makeEqualPeriods,
  makePeriods,
  periodLabel,
  readYearCounts,
} from '../yearPeriods';
import { PRESS_SCHEMES, PressGroup, buildPressCorpora, pick, restGroup } from '../pressGroups';
import { UiLang, UiStrings } from '../i18n';
import type { MapNode } from './CorpusMap';

/**
 * Peptides: small tools that do something to a corpus. They stand in a dock on the corpus map;
 * a corpus is dragged onto one (or one onto a corpus), a small dialog shows what it will do,
 * and OK makes new corpora under the old one: dedup (one of each book) and periods (one corpus per span of years).
 * Gather goes the other way: it meets several corpora one after another and makes them a family (or compares them).
 */

const fmt = (n: number) => n.toLocaleString('nb-NO');

/** The peptides there are; each is a drop target on the map (`peptide:<id>`). */
export type PeptideId = 'dedup' | 'periods' | 'press' | 'gather';
export const PEPTIDES: PeptideId[] = ['dedup', 'periods', 'press', 'gather'];

export const peptideName = (t: UiStrings, kind: PeptideId) =>
  ({ periods: t.peptidePeriodsName, gather: t.peptideGatherName, press: t.peptidePressName, dedup: t.peptideDedupName })[kind];
export const peptideHint = (t: UiStrings, kind: PeptideId) =>
  ({ periods: t.peptidePeriodsHint, gather: t.peptideGatherHint, press: t.peptidePressHint, dedup: t.peptideDedupHint })[kind];
const peptideAbout = (t: UiStrings, kind: PeptideId) =>
  ({ periods: t.peptidePeriodsAbout, gather: t.peptideGatherAbout, press: t.peptidePressAbout, dedup: t.peptideDedupAbout })[kind];

/**
 * An urchin: a round body with spikes, a little angular, so it does not read as a corpus card.
 * Dedup has a full centre (one of each); periods have a row of bars (time cut in pieces); gather holds three dots (several in one).
 */
export const PeptideIcon: React.FC<{ size?: number; kind?: PeptideId }> = ({ size = 30, kind = 'dedup' }) => {
  const spikes = kind === 'periods' ? 9 : kind === 'gather' ? 10 : kind === 'press' ? 11 : 12;
  const c = 20;
  const pts: string[] = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes - Math.PI / 2;
    const r = i % 2 ? 12 : 18;
    pts.push(`${(c + Math.cos(a) * r).toFixed(1)},${(c + Math.sin(a) * r).toFixed(1)}`);
  }
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="peptide-icon">
      <polygon points={pts.join(' ')} />
      {kind === 'periods' ? (
        [-5, 0, 5].map((dx) => <rect key={dx} x={c + dx - 1.5} y={c - 6} width={3} height={12} rx={1} />)
      ) : kind === 'press' ? (
        // A folded paper: three lines of print.
        [-4, 0, 4].map((dy) => <rect key={dy} x={c - 6} y={c + dy - 1} width={dy === 4 ? 8 : 12} height={2} rx={0.5} />)
      ) : kind === 'gather' ? (
        [
          [0, -4.5],
          [-4.5, 3],
          [4.5, 3],
        ].map(([dx, dy]) => <circle key={`${dx},${dy}`} cx={c + dx} cy={c + dy} r={3} />)
      ) : (
        <circle cx={c} cy={c} r={7} />
      )}
    </svg>
  );
};

/** What a peptide is and does, shown on a click on it. */
export const PeptideStory: React.FC<{ t: UiStrings; kind: PeptideId; onClose: () => void }> = ({ t, kind, onClose }) => {
  const name = peptideName(t, kind);
  const about = peptideAbout(t, kind);
  return (
    <div className="corpus-map-peptide-story" role="dialog" aria-label={name}>
      <div className="corpus-map-combine-head">
        <strong>
          <PeptideIcon size={18} kind={kind} /> {name}
        </strong>
        <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>
      {about.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
    </div>
  );
};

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

/** Small bars, one per year, shaded by period, so the cut can be seen before it is made. */
const YearBars: React.FC<{ counts: YearCounts; from: number; to: number; periods: Period[] }> = ({ counts, from, to, periods }) => {
  const W = 320;
  const H = 44;
  const span = Math.max(1, to - from + 1);
  let max = 0;
  for (let y = from; y <= to; y++) max = Math.max(max, counts.get(y) ?? 0);
  const bw = W / span;
  const periodOf = (y: number) => periods.findIndex((p) => y >= p.from && y <= p.to);
  return (
    <svg className="period-bars" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      {Array.from({ length: span }, (_, i) => {
        const y = from + i;
        const n = counts.get(y) ?? 0;
        if (n === 0 || max === 0) return null;
        const h = Math.max(1, (Math.sqrt(n) / Math.sqrt(max)) * (H - 2));
        const k = periodOf(y);
        return (
          <rect
            key={y}
            x={i * bw}
            y={H - h}
            width={Math.max(0.6, bw - (bw > 3 ? 1 : 0))}
            height={h}
            className={k < 0 ? 'out' : k % 2 ? 'odd' : 'even'}
          />
        );
      })}
    </svg>
  );
};

/** The dialog after a corpus and the period peptide have met: years in, one corpus per period out. */
export const PeriodBox: React.FC<{
  t: UiStrings;
  baseUrl: string;
  node: MapNode;
  /** How many saved corpora would fall out of My corpora for each new one (its 25 places). */
  room: number;
  /** How many corpora My corpora keeps. */
  savedMax: number;
  onCreate: (made: { label: string; corpusToken: string; size: number }[]) => void;
  onClose: () => void;
}> = ({ t, baseUrl, node, room, savedMax, onCreate, onClose }) => {
  const corpus = node.choice.corpus;
  const query = useMemo(() => corpusNode(node.choice), [node.choice]);
  const [counts, setCounts] = useState<YearCounts | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<PeriodMode>('years');
  /** Years per period, or the number of equal parts, as typed. */
  const [nText, setNText] = useState('10');
  const [fromText, setFromText] = useState('');
  const [toText, setToText] = useState('');
  const [name, setName] = useState(node.choice.label);
  const [made, setMade] = useState<number | null>(null);

  useEffect(() => {
    const ac = { stop: false };
    readYearCounts(baseUrl, query)
      .then((c) => {
        if (ac.stop) return;
        setCounts(c);
        const years = [...c.keys()].sort((a, b) => a - b);
        if (years.length > 0) {
          const span = years[years.length - 1] - years[0] + 1;
          // A step that gives a handful of periods over the corpus' own years.
          setNText(String(PERIOD_STEPS.find((s) => Math.ceil(span / s) <= 8) ?? 100));
          setFromText(String(years[0]));
          setToText(String(years[years.length - 1]));
        }
      })
      .catch((err) => {
        if (!ac.stop) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      ac.stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const years = useMemo(() => (counts ? [...counts.keys()].sort((a, b) => a - b) : []), [counts]);
  const lo = years[0] ?? 0;
  const hi = years[years.length - 1] ?? 0;
  const from = Math.max(lo, Number.parseInt(fromText, 10) || lo);
  const to = Math.min(hi, Number.parseInt(toText, 10) || hi);
  const n = Math.max(1, Number.parseInt(nText, 10) || 1);
  const periods = useMemo(
    () =>
      !counts || from > to
        ? []
        : mode === 'years'
          ? makePeriods(counts, n, from, to)
          : makeEqualPeriods(counts, Math.min(n, 100), from, to),
    [counts, mode, n, from, to]
  );
  const pickMode = (m: PeriodMode) => {
    if (m === mode) return;
    setMode(m);
    setNText(m === 'years' ? '10' : '4');
  };
  const dated = useMemo(() => (counts ? [...counts.values()].reduce((a, b) => a + b, 0) : 0), [counts]);
  const undated = Math.max(0, corpus.size - dated);
  const tooMany = periods.length > PERIODS_MAX;
  const pushOut = Math.max(0, periods.length - room);

  const make = async () => {
    setError(null);
    setMade(0);
    try {
      const built = await buildPeriodCorpora(baseUrl, query, periods, setMade);
      const prefix = name.trim() || node.choice.label;
      onCreate(built.map((b) => ({ label: `${prefix} · ${periodLabel(b.period)}`, corpusToken: b.corpusToken, size: b.size })));
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setMade(null);
    }
  };

  return (
    <div className="corpus-map-combine corpus-map-dedup" role="dialog" aria-label={t.periodsTitle(node.choice.label)}>
      <div className="corpus-map-combine-head">
        <strong>
          <PeptideIcon size={18} kind="periods" /> {t.periodsTitle(node.choice.label)}
        </strong>
        <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>
      {error && <p className="error-text">{error}</p>}
      {!counts && !error && (
        <p className="muted" role="status">
          {t.periodsReading}
        </p>
      )}
      {counts && years.length === 0 && <p className="muted">{t.periodsNoYears}</p>}
      {counts && years.length > 0 && (
        <>
          <YearBars counts={counts} from={lo} to={hi} periods={periods} />
          <div className="period-axis muted">
            <span>{lo}</span>
            <span>{hi}</span>
          </div>
          <div className="dedup-options">
            <div className="view-switch" role="group" aria-label={t.periodsMode}>
              {(['years', 'equal'] as const).map((m) => (
                <button key={m} type="button" className="view-switch-btn" aria-pressed={mode === m} onClick={() => pickMode(m)}>
                  {m === 'years' ? t.periodsModeYears : t.periodsModeEqual}
                </button>
              ))}
            </div>
            <div className="period-n">
              <label>
                {mode === 'years' ? t.periodsStep : t.periodsParts}
                <input inputMode="numeric" value={nText} onChange={(e) => setNText(e.target.value)} />
              </label>
              {(mode === 'years' ? PERIOD_STEPS : PERIOD_PARTS).map((v) => (
                <button key={v} type="button" className="btn-tiny" aria-pressed={n === v} onClick={() => setNText(String(v))}>
                  {v}
                </button>
              ))}
            </div>
            <div className="period-span">
              <label>
                {t.periodsFrom}
                <input inputMode="numeric" value={fromText} onChange={(e) => setFromText(e.target.value)} />
              </label>
              <label>
                {t.periodsTo}
                <input inputMode="numeric" value={toText} onChange={(e) => setToText(e.target.value)} />
              </label>
            </div>
          </div>
          <p className="dedup-summary" role="status">
            <strong>{t.periodsSummary(periods.length)}</strong>
            {undated > 0 && (
              <>
                <br />
                <span className="muted">{t.periodsUndated(fmt(undated))}</span>
              </>
            )}
          </p>
          {periods.length > 0 && (
            <ul className="dedup-groups period-list">
              {periods.map((p) => (
                <li key={p.from}>
                  <span className="dedup-group-title">{periodLabel(p)}</span>
                  <span className="muted"> · {fmt(p.docs)}</span>
                </li>
              ))}
            </ul>
          )}
          {tooMany ? (
            <p className="error-text">{t.periodsTooMany(periods.length, PERIODS_MAX)}</p>
          ) : (
            periods.length > 0 && (
              <form
                className="corpus-map-name field-stack"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (made === null) void make();
                }}
              >
                {pushOut > 0 && <p className="muted">{t.periodsPushOut(pushOut, savedMax)}</p>}
                <label>
                  {t.periodsNameLabel}
                  <input value={name} onChange={(e) => setName(e.target.value)} />
                </label>
                <button type="submit" className="btn-primary" disabled={made !== null}>
                  {made !== null ? t.periodsMaking(made, periods.length) : t.periodsMake(periods.length)}
                </button>
              </form>
            )
          )}
        </>
      )}
    </div>
  );
};

/**
 * The dialog after a newspaper corpus and the newspaper peptide have met: the corpus split by groups of
 * titles (a scheme in pressGroups.ts; first the party press), one new corpus per group, made a family.
 * The group corpora are built at once to show their sizes; OK saves the ones ticked.
 */
export const PressBox: React.FC<{
  t: UiStrings;
  lang: UiLang;
  baseUrl: string;
  node: MapNode;
  room: number;
  savedMax: number;
  onCreate: (made: { label: string; corpusToken: string; size: number }[], scheme: string) => void;
  onClose: () => void;
}> = ({ t, lang, baseUrl, node, room, savedMax, onCreate, onClose }) => {
  const news = node.choice.doctype.length > 0 && node.choice.doctype.every((d) => d === 'digavis');
  const query = useMemo(() => corpusNode(node.choice), [node.choice]);
  const [schemeId, setSchemeId] = useState(PRESS_SCHEMES[0].id);
  const scheme = PRESS_SCHEMES.find((s) => s.id === schemeId) ?? PRESS_SCHEMES[0];
  const groups = useMemo<PressGroup[]>(() => [...scheme.groups, restGroup(scheme)], [scheme]);
  const [built, setBuilt] = useState<{ group: PressGroup; corpusToken: string; size: number }[] | null>(null);
  const [counted, setCounted] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [off, setOff] = useState<Set<string>>(new Set(['rest']));
  const [name, setName] = useState(node.choice.label);

  useEffect(() => {
    if (!news) return;
    const ac = { stop: false };
    setBuilt(null);
    setCounted(0);
    buildPressCorpora(baseUrl, query, groups, (n) => !ac.stop && setCounted(n))
      .then((b) => !ac.stop && setBuilt(b))
      .catch((err) => !ac.stop && setError(err instanceof Error ? err.message : String(err)));
    return () => {
      ac.stop = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id, schemeId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const chosen = (built ?? []).filter((b) => b.size > 0 && !off.has(b.group.id));
  // The rest is usually far larger than any group; the bars are scaled to the groups, the rest's capped.
  const max = Math.max(1, ...(built ?? []).filter((b) => !b.group.restOf).map((b) => b.size));
  const toggle = (id: string) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  const pushOut = Math.max(0, chosen.length - room);
  const title = t.pressTitle(node.choice.label);

  return (
    <div className="corpus-map-combine corpus-map-dedup corpus-map-press" role="dialog" aria-label={title}>
      <div className="corpus-map-combine-head">
        <strong>
          <PeptideIcon size={18} kind="press" /> {title}
        </strong>
        <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>
      {!news ? (
        <p className="muted">{t.pressNotNews}</p>
      ) : (
        <>
          {PRESS_SCHEMES.length > 1 ? (
            <div className="view-switch" role="group" aria-label={t.pressScheme}>
              {PRESS_SCHEMES.map((s) => (
                <button key={s.id} type="button" className="view-switch-btn" aria-pressed={s.id === schemeId} onClick={() => setSchemeId(s.id)}>
                  {pick(s.label, lang)}
                </button>
              ))}
            </div>
          ) : (
            <p className="press-scheme">
              <strong>{pick(scheme.label, lang)}</strong>
            </p>
          )}
          <p className="muted">{pick(scheme.note, lang)}</p>
          {error && <p className="error-text">{error}</p>}
          {!built && !error && (
            <p className="muted" role="status">
              {t.pressCounting(counted, groups.length)}
            </p>
          )}
          {built && (
            <>
              <ul className="press-groups">
                {built.map((b) => {
                  const empty = b.size === 0;
                  const papers = b.group.papers.map((p) => p.name).join(', ');
                  return (
                    <li key={b.group.id} className={empty ? 'empty' : ''}>
                      <label title={papers || undefined}>
                        <input type="checkbox" disabled={empty} checked={!empty && !off.has(b.group.id)} onChange={() => toggle(b.group.id)} />
                        <span className="press-group-label">{pick(b.group.label, lang)}</span>
                        <span className="family-parts-bar" aria-hidden="true">
                          <span style={{ width: `${Math.min(100, (100 * b.size) / max)}%` }} />
                        </span>
                        <span className="muted press-group-size">{fmt(b.size)}</span>
                      </label>
                      <span className="muted press-group-papers">{b.group.restOf ? t.pressRestNote : papers}</span>
                    </li>
                  );
                })}
              </ul>
              {chosen.length === 0 ? (
                <p className="muted">{t.pressNone}</p>
              ) : (
                <form
                  className="corpus-map-name field-stack"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const prefix = name.trim() || node.choice.label;
                    onCreate(
                      chosen.map((b) => ({ label: `${prefix} · ${pick(b.group.label, lang)}`, corpusToken: b.corpusToken, size: b.size })),
                      pick(scheme.label, lang)
                    );
                  }}
                >
                  {pushOut > 0 && <p className="muted">{t.periodsPushOut(pushOut, savedMax)}</p>}
                  <label>
                    {t.pressNameLabel}
                    <input value={name} onChange={(e) => setName(e.target.value)} />
                  </label>
                  <button type="submit" className="btn-primary">
                    {t.periodsMake(chosen.length)}
                  </button>
                </form>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
};

/**
 * The gather peptide's own box, opened by a click on it while it holds corpora: what it has gathered,
 * a name, and the two ways to end: make a family of them, or compare them at once. Either puts the peptide out.
 */
export const GatherBox: React.FC<{
  t: UiStrings;
  members: MapNode[];
  maxCompare: number;
  onRemove: (id: string) => void;
  onMake: (label: string) => void;
  onUse: () => void;
  onOff: () => void;
  onClose: () => void;
}> = ({ t, members, maxCompare, onRemove, onMake, onUse, onOff, onClose }) => {
  const [name, setName] = useState('');
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const total = members.reduce((a, m) => a + m.choice.corpus.size, 0);
  const max = Math.max(1, ...members.map((m) => m.choice.corpus.size));
  const enough = members.length >= 2;
  return (
    <div className="corpus-map-peptide-story corpus-map-gather" role="dialog" aria-label={t.peptideGatherName}>
      <div className="corpus-map-combine-head">
        <strong>
          <PeptideIcon size={18} kind="gather" /> {t.familyPicked(members.length)}
        </strong>
        <button type="button" className="dialog-panel-close" aria-label={t.closeBtn} onClick={onClose}>
          ×
        </button>
      </div>
      <div className="family-parts">
        <ul>
          {members.map((m) => (
            <li key={m.id}>
              <button type="button" title={t.gatherRemove} aria-label={`${t.gatherRemove}: ${m.choice.label}`} onClick={() => onRemove(m.id)}>
                <span className="family-parts-label">{m.choice.label}</span>
                <span className="family-parts-bar" aria-hidden="true">
                  <span style={{ width: `${(100 * m.choice.corpus.size) / max}%` }} />
                </span>
                <span className="muted family-parts-size">{fmt(m.choice.corpus.size)}</span>
                <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="muted">{enough ? t.gatherTotal(fmt(total)) : t.gatherNeedsTwo}</p>
      <label className="corpus-map-selbar-name">
        {t.gatherNameLabel}{' '}
        <input value={name} placeholder={t.familyDefaultName(members.length)} onChange={(e) => setName(e.target.value)} />
      </label>
      <div className="corpus-flower-actions family-delete-actions">
        <button type="button" className="btn-secondary" onClick={onOff}>
          {t.gatherOff}
        </button>
        <button
          type="button"
          className="btn-secondary"
          disabled={!enough}
          title={members.length > maxCompare ? t.familyCompareFirst(maxCompare) : undefined}
          onClick={onUse}
        >
          {t.corpusMapUse}
        </button>
        <button type="button" className="btn-primary" disabled={!enough} onClick={() => onMake(name.trim() || t.familyDefaultName(members.length))}>
          {t.familyMake}
        </button>
      </div>
    </div>
  );
};
