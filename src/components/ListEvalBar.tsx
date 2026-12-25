import React, { useId } from 'react';
import { UiStrings } from '../i18n';
import { ListEval } from '../wordListEval';
import { WordList } from '../wordLists';

const pct = (x: number) => `${Math.round(x * 100)} %`;

/** One line of figures for one table (the whole, a side, or a part). */
export const ListEvalLine: React.FC<{ t: UiStrings; label?: string; ev: ListEval }> = ({ t, label, ev }) => (
  <div className="list-eval-line">
    {label && <strong className="list-eval-label">{label}</strong>}
    <span>{t.listEvalFound(ev.found, ev.entries)}</span>
    <span title={t.listEvalTopTitle}>{t.listEvalTop(ev.inTop, ev.k)}</span>
    <span title={t.listEvalPrecisionTitle}>
      {t.listEvalPrecision} {pct(ev.precision)}
    </span>
    <span title={t.listEvalRecallTitle}>
      {t.listEvalRecall} {pct(ev.recall)}
    </span>
    {ev.medianRank != null && <span>{t.listEvalMedian(ev.medianRank)}</span>}
    {ev.weightCoverage != null && <span title={t.listEvalWeightTitle}>{t.listEvalWeight(pct(ev.weightCoverage), ev.k)}</span>}
    {ev.spearman != null && (
      <span title={t.listEvalRhoTitle}>
        ρ = {ev.spearman.toFixed(2)} (n {ev.spearmanN})
      </span>
    )}
    {ev.missing.length > 0 && (
      <details className="list-eval-missing">
        <summary>{t.listEvalMissing(ev.missing.length)}</summary>
        <span>{ev.missing.slice(0, 60).join(', ')}{ev.missing.length > 60 ? ' …' : ''}</span>
      </details>
    )}
  </div>
);

/**
 * «Mot ordliste»: picks a word list to hold the collocations against, how many of the first
 * collocates count, and whether only the list's words are shown; the figures stand under it.
 */
export const ListEvalBar: React.FC<{
  t: UiStrings;
  lists: WordList[];
  listId: string | null;
  onListId: (id: string | null) => void;
  k: number;
  onK: (k: number) => void;
  onlyList: boolean;
  onOnlyList: (v: boolean) => void;
  /** The measure the weights are compared with, named for the reader. */
  measureLabel: string;
  results: { label?: string; ev: ListEval }[];
}> = ({ t, lists, listId, onListId, k, onK, onlyList, onOnlyList, measureLabel, results }) => {
  const listSel = useId();
  const kSel = useId();
  const onlyId = useId();
  if (lists.length === 0) return null;
  const list = lists.find((l) => l.id === listId) ?? null;
  return (
    <div className="list-eval">
      <div className="list-eval-head">
        <div className="field-inline">
          <label htmlFor={listSel}>{t.listEvalAgainst}</label>
          <select id={listSel} value={list?.id ?? ''} onChange={(e) => onListId(e.target.value || null)}>
            <option value="">{t.listEvalNone}</option>
            {lists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name} ({l.entries.length})
              </option>
            ))}
          </select>
        </div>
        {list && (
          <>
            <div className="field-inline">
              <label htmlFor={kSel}>{t.listEvalK}</label>
              <select id={kSel} value={k} onChange={(e) => onK(Number(e.target.value))}>
                {[10, 20, 50, 100, 200].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>
            <div className="checkbox-inline">
              <input id={onlyId} type="checkbox" checked={onlyList} onChange={(e) => onOnlyList(e.target.checked)} />
              <label htmlFor={onlyId}>{t.listEvalOnly}</label>
            </div>
            <span className="muted list-eval-note">{t.listEvalNote(measureLabel)}</span>
          </>
        )}
      </div>
      {list && results.map((r, i) => <ListEvalLine key={i} t={t} label={r.label} ev={r.ev} />)}
    </div>
  );
};
