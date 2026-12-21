import React, { useId, useMemo, useState } from 'react';
import { CollocationRow } from '../api';
import { UiStrings } from '../i18n';
import { newWordListId, WordEntry, WordList, wordListHandle } from '../wordLists';
import { DialogPanel } from './DialogPanel';

/** The columns a word list can take its weights from (higher is stronger in all of them). */
export type CollWeightKey = 'counts' | 'g' | 'ratio' | 'z' | 'tfidf' | 'localScore' | 'localRatio';

export function collWeight(row: CollocationRow, key: CollWeightKey): number | null {
  const v =
    key === 'counts'
      ? row.counts
      : key === 'g'
        ? row.g
        : key === 'ratio'
          ? row.ratio
          : key === 'z'
            ? row.z
            : key === 'tfidf'
              ? row.tfidf
              : key === 'localScore'
                ? row.localScore
                : row.localRatio;
  return v != null && Number.isFinite(v) ? v : null;
}

type Side = 'before' | 'after' | 'both';

const TOP_CHOICES = [20, 50, 100, 200, 500];

/**
 * «Lagre som ordliste»: the strongest collocates by one measure become a weighted word list
 * (`source.kind: 'collocations'`), with the search expression, the corpus and the measure noted.
 * The table's word filter and hidden punctuation apply, since the rows come as shown.
 */
export const CollSaveWordList: React.FC<{
  t: UiStrings;
  /** Rows as shown: one table, or the two sides of a split. */
  main: CollocationRow[] | null;
  before: CollocationRow[] | null;
  after: CollocationRow[] | null;
  measures: { key: CollWeightKey; label: string }[];
  defaultMeasure: CollWeightKey;
  query: string;
  corpusLabel: string;
  lists: WordList[];
  onSave: (list: WordList) => void;
  onOpenWordLists: () => void;
  onClose: () => void;
}> = ({ t, main, before, after, measures, defaultMeasure, query, corpusLabel, lists, onSave, onOpenWordLists, onClose }) => {
  const nameId = useId();
  const topId = useId();
  const measureId = useId();
  const sideId = useId();
  const split = !main && Boolean(before || after);

  const [name, setName] = useState(() => {
    const base = t.collSaveDefaultName(query);
    const taken = new Set(lists.map((l) => wordListHandle(l.name)));
    let n = base;
    for (let i = 2; taken.has(wordListHandle(n)); i++) n = `${base} ${i}`;
    return n;
  });
  const [top, setTop] = useState(50);
  const [measure, setMeasure] = useState<CollWeightKey>(defaultMeasure);
  const [side, setSide] = useState<Side>('both');
  const [saved, setSaved] = useState<string | null>(null);

  const entries = useMemo<WordEntry[]>(() => {
    const pools: CollocationRow[][] = split
      ? side === 'before'
        ? [before ?? []]
        : side === 'after'
          ? [after ?? []]
          : [before ?? [], after ?? []]
      : [main ?? []];
    // A word on both sides keeps its stronger weight.
    const best = new Map<string, number>();
    for (const rows of pools) {
      for (const r of rows) {
        const w = collWeight(r, measure);
        if (w == null) continue;
        const prev = best.get(r.word);
        if (prev == null || w > prev) best.set(r.word, w);
      }
    }
    return [...best.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, top)
      .map(([label, w]) => ({ label, weight: measure === 'counts' ? w : Math.round(w * 1000) / 1000 }));
  }, [after, before, main, measure, side, split, top]);

  const handle = wordListHandle(name);
  const clash = lists.some((l) => wordListHandle(l.name) === handle);
  const measureLabel = measures.find((m) => m.key === measure)?.label ?? measure;

  const save = () => {
    if (!handle || clash || entries.length === 0) return;
    const now = Date.now();
    onSave({
      id: newWordListId(),
      name: name.trim(),
      entries,
      source: { kind: 'collocations', corpusLabel, query, measure: measureLabel },
      createdAt: now,
      updatedAt: now,
    });
    setSaved(handle);
  };

  return (
    <DialogPanel title={t.collSaveTitle} closeLabel={t.closeBtn} onClose={onClose} className="coll-save-dialog">
      {saved ? (
        <div className="coll-save-done">
          <p>{t.collSaveDone(saved)}</p>
          <div className="coll-save-buttons">
            <button type="button" className="btn-primary" onClick={onOpenWordLists}>
              {t.wordListOpenView}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t.closeBtn}
            </button>
          </div>
        </div>
      ) : (
        <div className="coll-save-form">
          <div className="field-stack">
            <label htmlFor={nameId}>{t.wordListName}</label>
            <input id={nameId} type="text" value={name} onChange={(e) => setName(e.target.value)} />
            <span className={clash ? 'coll-save-warn' : 'muted'}>
              {clash ? t.wordListClash(handle) : handle ? `@${handle}` : ''}
            </span>
          </div>
          <div className="coll-save-row">
            <div className="field-inline">
              <label htmlFor={topId}>{t.collSaveTop}</label>
              <select id={topId} value={top} onChange={(e) => setTop(Number(e.target.value))}>
                {TOP_CHOICES.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="field-inline">
              <label htmlFor={measureId}>{t.collSaveMeasure}</label>
              <select id={measureId} value={measure} onChange={(e) => setMeasure(e.target.value as CollWeightKey)}>
                {measures.map((m) => (
                  <option key={m.key} value={m.key}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
            {split && (
              <div className="field-inline">
                <label htmlFor={sideId}>{t.collSaveSide}</label>
                <select id={sideId} value={side} onChange={(e) => setSide(e.target.value as Side)}>
                  <option value="both">{t.collSaveSideBoth}</option>
                  <option value="before">{t.collSaveSideBefore}</option>
                  <option value="after">{t.collSaveSideAfter}</option>
                </select>
              </div>
            )}
          </div>
          <p className="muted coll-save-note">{t.collSaveNote(entries.length, measureLabel)}</p>
          {entries.length > 0 && (
            <p className="coll-save-preview">
              {entries.slice(0, 12).map((e) => e.label).join(', ')}
              {entries.length > 12 ? ' …' : ''}
            </p>
          )}
          <div className="coll-save-buttons">
            <button type="button" className="btn-primary" onClick={save} disabled={!handle || clash || entries.length === 0}>
              {t.collSaveButton}
            </button>
            <button type="button" className="btn-secondary" onClick={onClose}>
              {t.wordListCancel}
            </button>
          </div>
        </div>
      )}
    </DialogPanel>
  );
};
