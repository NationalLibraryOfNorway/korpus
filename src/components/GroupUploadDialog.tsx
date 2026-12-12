import React, { useId, useMemo, useState } from 'react';
import type { UiStrings } from '../i18n';
import { CorpusGroup, CorpusTable, distinctValues, groupCorpusTable, OTHER_GROUP } from '../excelCorpusParser';
import { DialogPanel } from './DialogPanel';

/** The name a group gets in lists and corpus labels. */
export function groupValueLabel(value: string, t: UiStrings): string {
  return value === OTHER_GROUP ? t.groupUploadOther : value === '' ? t.groupUploadUnknown : value;
}

/**
 * After a corpus file with more columns is uploaded: pick a column, see its values with counts,
 * and make a corpus per value to compare. The whole file is already the active corpus.
 */
export const GroupUploadDialog: React.FC<{
  t: UiStrings;
  fileName: string;
  table: CorpusTable;
  maxGroups: number;
  busy: boolean;
  error: string | null;
  onClose: () => void;
  onBuild: (column: string, groups: CorpusGroup[]) => void;
}> = ({ t, fileName, table, maxGroups, busy, error, onClose, onBuild }) => {
  const selectId = useId();
  // Columns other than the id column; the default is the first with 2–200 values.
  const columns = useMemo(
    () =>
      table.header
        .map((name, i) => ({ name, i, n: i === table.idCol || !name ? 0 : distinctValues(table, i) }))
        .filter((c) => c.i !== table.idCol && c.name && c.n > 0),
    [table]
  );
  const [col, setCol] = useState<number>(() => (columns.find((c) => c.n >= 2 && c.n <= 200) ?? columns[0])?.i ?? -1);
  const groups = useMemo(() => (col >= 0 ? groupCorpusTable(table, col, maxGroups) : []), [table, col, maxGroups]);
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());
  const picked = groups.filter((g) => !off.has(g.value));
  const toggle = (v: string) =>
    setOff((prev) => {
      const next = new Set(prev);
      if (next.has(v)) next.delete(v);
      else next.add(v);
      return next;
    });

  return (
    <DialogPanel title={t.groupUploadTitle(fileName)} closeLabel={t.closeBtn} onClose={onClose} className="composer-sheet group-upload">
      <p className="muted group-upload-hint">{t.groupUploadHint}</p>
      <div className="field-inline">
        <label htmlFor={selectId}>{t.groupUploadColumn}</label>
        <select
          id={selectId}
          value={col}
          onChange={(e) => {
            setCol(Number(e.target.value));
            setOff(new Set());
          }}
        >
          {columns.map((c) => (
            <option key={c.i} value={c.i}>
              {c.name} ({t.groupUploadValues(c.n)})
            </option>
          ))}
        </select>
      </div>
      {error && (
        <div role="alert" className="error-banner">
          {error}
        </div>
      )}
      <div className="compare-picker-actions">
        <button
          type="button"
          className="btn-primary"
          disabled={busy || picked.length < 2}
          aria-busy={busy}
          onClick={() => onBuild(table.header[col], picked)}
        >
          {busy ? t.groupUploadBusy : t.groupUploadMake(picked.length)}
        </button>
        <button type="button" className="btn-secondary" onClick={onClose}>
          {t.groupUploadSkip}
        </button>
      </div>
      <ul className="group-upload-list">
        {groups.map((g) => (
          <li key={g.value}>
            <label>
              <input type="checkbox" checked={!off.has(g.value)} onChange={() => toggle(g.value)} />
              <span className={g.value === '' || g.value === OTHER_GROUP ? 'muted' : undefined}>{groupValueLabel(g.value, t)}</span>
              <span className="muted group-upload-count">{g.rows.toLocaleString('nb-NO')}</span>
            </label>
          </li>
        ))}
      </ul>
    </DialogPanel>
  );
};
