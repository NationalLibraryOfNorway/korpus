import React, { useEffect, useRef, useState } from 'react';
import { buildCorpusRequest, fetchCorpusFacets } from '../api';
import { CompareCorpus, WHOLE_COLLECTION_PREFIX, corpusNode } from '../compare';
import { UiStrings } from '../i18n';

/**
 * The metadata flower: petals around a corpus card, one per field that fits its collection.
 * A petal opens a small field beside it; each choice is counted inside the corpus at once
 * (one /corpus call) and shown as a ghost card, and Enter makes it a new corpus under this one.
 */

export type FlowerField =
  | 'authors'
  | 'year'
  | 'subjects'
  | 'literaryform'
  | 'lang_doc'
  | 'publisher'
  | 'ddc'
  | 'title'
  | 'city'
  | 'weekday';

/** Fields where the server's facet list is short enough to show as choices. */
const LIST_FIELDS: FlowerField[] = ['literaryform', 'lang_doc'];
/** Fields typed with suggestions (prefix search in the facet index). */
const SUGGEST_FIELDS: FlowerField[] = ['authors', 'subjects', 'publisher', 'ddc', 'title', 'city'];
const WEEKDAYS = ['1', '2', '3', '4', '5', '6', '7', '1-5', '6-7'];

export function flowerFields(doctype: string[]): FlowerField[] {
  const books = doctype.includes('digibok');
  const news = doctype.includes('digavis');
  const out: FlowerField[] = ['year'];
  if (news) out.push('title', 'city', 'weekday');
  if (books) out.push('authors', 'subjects', 'literaryform', 'ddc', 'publisher', 'lang_doc');
  return out.slice(0, 8);
}

export interface FlowerChoice {
  /** Query node for the field, ANDed with the corpus. */
  node: Record<string, unknown>;
  /** Short text for the new corpus' name. */
  text: string;
}

export interface Ghost {
  label: string;
  size: number;
  corpusToken: string;
}

const fmt = (n: number) => n.toLocaleString('nb-NO');

/** Petals on a circle around a card; near the top or bottom edge on one half only, so none is cut off. */
export function petalLayout(n: number, x: number, y: number, mapWidth: number, mapHeight: number) {
  const nearTop = y < 150;
  const nearBottom = y > mapHeight - 150;
  const r = nearTop || nearBottom ? 150 : 128;
  const [a0, a1] = nearTop ? [12, 168] : nearBottom ? [192, 348] : [-90, 270];
  const full = !nearTop && !nearBottom;
  const step = (a1 - a0) / (full ? n : Math.max(1, n - 1));
  return Array.from({ length: n }, (_, i) => {
    const a = ((a0 + i * step) * Math.PI) / 180;
    return {
      x: Math.min(mapWidth - 60, Math.max(60, x + Math.cos(a) * r * 1.35)),
      y: Math.min(mapHeight - 20, Math.max(20, y + Math.sin(a) * r * 0.8)),
    };
  });
}

/** Where the small card of an open petal stands: beside its petal, inside the map. */
export function petalCard(pos: { x: number; y: number } | null, mapWidth: number, mapHeight: number, cardW = 260) {
  if (!pos) return { left: 0, top: 0, width: cardW };
  return {
    left: Math.min(mapWidth - cardW - 8, Math.max(8, pos.x - cardW / 2)),
    top: pos.y > mapHeight / 2 ? Math.max(8, pos.y - 230) : pos.y + 24,
    width: cardW,
  };
}

/** Capitalises the first letter, as the metadata index stores names and subjects. */
const cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);

export const CorpusFlower: React.FC<{
  t: UiStrings;
  baseUrl: string;
  choice: CompareCorpus;
  /** Centre of the card, in map pixels. */
  x: number;
  y: number;
  mapWidth: number;
  mapHeight: number;
  onUse: () => void;
  /** Gives the corpus a name of one's own; absent for the whole collections and ready-made corpora. */
  onRename?: (label: string) => void;
  /** Removes the corpus from My corpora; absent for the whole collections, ready-made corpora and an unsaved one. */
  onRemove?: () => void;
  /** Takes the corpus, and all made from it, off the map (onto the shelf). */
  onHide?: () => void;
  /** Shares the corpus' token file, or downloads it; absent for the whole collections. */
  onShare?: () => void;
  onDownload?: () => void;
  /** How the corpus was made, shown under the name field. */
  origin?: string;
  onGhost: (g: Ghost | null) => void;
  onCreate: (g: Ghost) => void;
  onClose: () => void;
}> = ({ t, baseUrl, choice, x, y, mapWidth, mapHeight, onUse, onRename, onRemove, onHide, onShare, onDownload, origin, onGhost, onCreate, onClose }) => {
  const fields = flowerFields(choice.doctype);
  const [open, setOpen] = useState<FlowerField | 'rename' | 'remove' | 'share' | null>(null);
  const [newName, setNewName] = useState(choice.label);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const [counting, setCounting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const seq = useRef(0);

  // Petals on a circle; near the top edge on the lower half only, so none is cut off.
  const petals: { id: 'use' | 'rename' | 'remove' | 'hide' | 'share' | FlowerField }[] = [
    { id: 'use' },
    ...(onRename ? [{ id: 'rename' as const }] : []),
    ...(onShare ? [{ id: 'share' as const }] : []),
    ...fields.map((f) => ({ id: f })),
    ...(onHide ? [{ id: 'hide' as const }] : []),
    ...(onRemove ? [{ id: 'remove' as const }] : []),
  ];
  const petalPos = petalLayout(petals.length, x, y, mapWidth, mapHeight);

  const count = async (c: FlowerChoice) => {
    const my = ++seq.current;
    setCounting(true);
    setError(null);
    try {
      const { data } = await buildCorpusRequest(baseUrl, { query: { and: [corpusNode(choice), c.node] } });
      if (my !== seq.current) return;
      // A whole collection is named by its type («Aviser · Bergen»), not «Alle aviser · Bergen».
      const base = choice.id.startsWith(WHOLE_COLLECTION_PREFIX) ? t.doctypeName(choice.doctype[0]) : choice.label;
      const g = { label: `${base} · ${c.text}`, size: data.size, corpusToken: data.corpusToken };
      setGhost(g);
      onGhost(data.size > 0 ? g : null);
    } catch (err) {
      if (my === seq.current) setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (my === seq.current) setCounting(false);
    }
  };

  const openField = (f: FlowerField | 'rename' | 'remove' | 'share') => {
    setOpen((cur) => (cur === f ? null : f));
    setGhost(null);
    onGhost(null);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (open) {
          setOpen(null);
          onGhost(null);
        } else onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose, onGhost]);

  const openIdx = open ? petals.findIndex((p) => p.id === open) : -1;
  const fieldPos = openIdx >= 0 ? petalPos[openIdx] : null;
  // The field card stands beside its petal, inside the map.
  const { left: cardLeft, top: cardTop, width: cardW } = petalCard(fieldPos, mapWidth, mapHeight);

  return (
    <div className="corpus-flower" onPointerDown={(e) => e.stopPropagation()}>
      <svg className="corpus-flower-stems" width={mapWidth} height={mapHeight} aria-hidden="true">
        {petalPos.map((p, i) => (
          <line key={i} x1={x} y1={y} x2={p.x} y2={p.y} />
        ))}
      </svg>
      {petals.map((p, i) => (
        <button
          key={p.id}
          type="button"
          className={['corpus-flower-petal', p.id === 'use' ? 'use' : '', p.id === 'remove' ? 'remove' : '', open === p.id ? 'open' : ''].join(' ')}
          style={{ left: petalPos[i].x, top: petalPos[i].y }}
          aria-expanded={p.id === 'use' || p.id === 'hide' ? undefined : open === p.id}
          onClick={() => (p.id === 'use' ? onUse() : p.id === 'hide' ? onHide?.() : openField(p.id))}
        >
          {p.id === 'use'
            ? t.corpusMapUse
            : p.id === 'hide'
              ? t.corpusMapHide
              : p.id === 'rename'
                ? t.corpusMapRename
                : p.id === 'share'
                  ? t.corpusMapShare
                : p.id === 'remove'
                  ? t.corpusMapRemove
                  : t.corpusMapField[p.id]}
        </button>
      ))}
      {open === 'rename' && fieldPos && onRename && (
        <form
          className="corpus-flower-card field-stack"
          style={{ left: cardLeft, top: cardTop, width: cardW }}
          aria-label={t.corpusMapRename}
          onSubmit={(e) => {
            e.preventDefault();
            if (newName.trim()) onRename(newName.trim());
            setOpen(null);
          }}
        >
          <label>
            {t.corpusMapRename}
            <input autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} />
          </label>
          {(origin ?? choice.label) !== newName && <span className="muted corpus-flower-origin">{origin ?? choice.label}</span>}
          <button type="submit" className="btn-primary" disabled={!newName.trim() || newName.trim() === choice.label}>
            {t.corpusMapRenameSave}
          </button>
        </form>
      )}
      {open === 'remove' && fieldPos && onRemove && (
        <div className="corpus-flower-card" style={{ left: cardLeft, top: cardTop, width: cardW }} role="group" aria-label={t.corpusMapRemove}>
          <p className="corpus-flower-ask">{t.corpusMapRemoveAsk(choice.label)}</p>
          <div className="corpus-flower-actions">
            <button type="button" className="btn-secondary" autoFocus onClick={() => setOpen(null)}>
              {t.cancelBtn}
            </button>
            <button type="button" className="btn-primary" onClick={onRemove}>
              {t.corpusMapRemove}
            </button>
          </div>
        </div>
      )}
      {open === 'share' && fieldPos && onShare && (
        <div className="corpus-flower-card" style={{ left: cardLeft, top: cardTop, width: cardW }} role="group" aria-label={t.corpusMapShare}>
          <p className="corpus-flower-ask muted">{t.corpusMapShareHint}</p>
          <div className="corpus-flower-actions">
            {onDownload && (
              <button type="button" className="btn-secondary" onClick={onDownload}>
                {t.downloadTokenBtn}
              </button>
            )}
            <button type="button" className="btn-primary" autoFocus onClick={onShare}>
              {t.shareCorpusTitle}
            </button>
          </div>
        </div>
      )}
      {open && open !== 'rename' && open !== 'remove' && open !== 'share' && fieldPos && (
        <div className="corpus-flower-card" style={{ left: cardLeft, top: cardTop, width: cardW }} role="group" aria-label={t.corpusMapField[open]}>
          <FieldInput
            key={open}
            t={t}
            baseUrl={baseUrl}
            field={open}
            choice={choice}
            onPick={(c) => void count(c)}
          />
          <div className="corpus-flower-result" role="status">
            {counting && <span className="muted">{t.corpusMapCountingShort}</span>}
            {!counting && error && <span className="error-text">{error}</span>}
            {!counting && !error && ghost && ghost.size === 0 && <span className="muted">{t.corpusMapNoDocs}</span>}
            {!counting && !error && ghost && ghost.size > 0 && (
              <button type="button" className="btn-primary corpus-flower-make" onClick={() => onCreate(ghost)}>
                {t.corpusMapMake(fmt(ghost.size))}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/** One field: a year span, a list of choices, weekdays, or a text field with suggestions and counts. */
const FieldInput: React.FC<{
  t: UiStrings;
  baseUrl: string;
  field: FlowerField;
  choice: CompareCorpus;
  onPick: (c: FlowerChoice) => void;
}> = ({ t, baseUrl, field, choice, onPick }) => {
  const [text, setText] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [values, setValues] = useState<{ value: string; docs: number }[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const token = choice.corpus.enabled ? choice.corpus.corpusToken : null;

  useEffect(() => {
    firstRef.current?.focus({ preventScroll: true });
  }, []);

  // Suggestions with counts inside this corpus (/corpus/facets takes the corpus).
  const isList = LIST_FIELDS.includes(field);
  const isSuggest = SUGGEST_FIELDS.includes(field);
  useEffect(() => {
    if (!isList && !isSuggest) return;
    if (isSuggest && text.trim().length < 1) {
      setValues([]);
      return;
    }
    const prefix = field === 'ddc' || field === 'title' ? text.trim() : cap(text.trim());
    const handle = window.setTimeout(async () => {
      try {
        const scope = token ? { corpusToken: token } : { query: corpusNode(choice) };
        const { data } = await fetchCorpusFacets(baseUrl, { k: field, prefix: isList ? '' : prefix, limit: isList ? 8 : 8, ...scope });
        setValues(data.values ?? []);
      } catch {
        setValues([]);
      }
    }, isList ? 0 : 180);
    return () => window.clearTimeout(handle);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [field, text, token]);

  const pick = (value: string, exact: boolean) => {
    setPicked(value);
    const node =
      field === 'ddc' && !exact ? { k: 'ddc', prefix: value } : exact ? { k: field, v: value } : { k: field, prefix: cap(value) };
    onPick({ node, text: value });
  };

  if (field === 'year') {
    const go = () => {
      const a = Number.parseInt(from, 10);
      const b = Number.parseInt(to || from, 10);
      if (!Number.isFinite(a) || !Number.isFinite(b)) return;
      const [lo, hi] = [Math.min(a, b), Math.max(a, b)];
      onPick({ node: { k: 'year', from: lo, to: hi }, text: lo === hi ? String(lo) : `${lo}–${hi}` });
    };
    return (
      <form
        className="corpus-flower-years"
        onSubmit={(e) => {
          e.preventDefault();
          go();
        }}
      >
        <label>
          {t.corpusMapFrom}
          <input ref={firstRef} inputMode="numeric" value={from} onChange={(e) => setFrom(e.target.value)} onBlur={go} />
        </label>
        <label>
          {t.corpusMapTo}
          <input inputMode="numeric" value={to} onChange={(e) => setTo(e.target.value)} onBlur={go} />
        </label>
        <button type="submit" className="btn-tiny">
          {t.corpusMapCount}
        </button>
      </form>
    );
  }

  if (field === 'weekday') {
    return (
      <div className="corpus-flower-choices">
        {WEEKDAYS.map((w) => {
          const [a, b] = w.split('-').map(Number);
          return (
            <button
              key={w}
              type="button"
              className={picked === w ? 'corpus-flower-choice chosen' : 'corpus-flower-choice'}
              onClick={() => {
                setPicked(w);
                onPick({
                  node: b ? { k: 'weekday', from: a, to: b } : { k: 'weekday', v: String(a) },
                  text: t.weekdayChoice(w).replace(/\s*\(.*\)$/, '').toLowerCase(),
                });
              }}
            >
              {t.weekdayChoice(w).replace(/\s*\(.*\)$/, '')}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className="corpus-flower-suggest">
      {isSuggest && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (text.trim()) pick(text.trim(), false);
          }}
        >
          <input
            ref={firstRef}
            value={text}
            placeholder={t.corpusMapTypeHint}
            aria-label={t.corpusMapField[field]}
            onChange={(e) => setText(e.target.value)}
          />
        </form>
      )}
      <div className="corpus-flower-choices">
        {values.map((v) => (
          <button
            key={v.value}
            type="button"
            className={picked === v.value ? 'corpus-flower-choice chosen' : 'corpus-flower-choice'}
            onClick={() => pick(v.value, true)}
          >
            <span>{v.value}</span>
            <span className="muted">{fmt(v.docs)}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
