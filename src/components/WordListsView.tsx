import { useEffect, useMemo, useRef, useState } from 'react';
import { UiStrings } from '../i18n';
import { ViewTileSlot } from '../ViewTileSlot';
import { downloadBlob } from '../svgExport';
import {
  WordList,
  entryExpression,
  entryForms,
  formatEntries,
  listOrGroup,
  newWordListId,
  parseEntries,
  wordListHandle,
  wordListKind,
  wordListTsv,
  wordListsJson,
  readWordListsJson,
} from '../wordLists';

interface Props {
  t: UiStrings;
  lists: WordList[];
  onChange: (lists: WordList[]) => void;
}

const SELECTED_KEY = 'neo-dhlab-wordlist-selected';

/** Reads a table (tab, semicolon or comma separated) with label/forms/weight/expression columns, else lines. */
function entriesFromFile(text: string) {
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const sep = lines[0]?.includes('\t') ? '\t' : null;
  const head = sep ? lines[0].split(sep).map((h) => h.trim().toLowerCase()) : [];
  if (sep && head.includes('label')) {
    const col = (n: string) => head.indexOf(n);
    return lines.slice(1).flatMap((l) => {
      const c = l.split(sep);
      const label = (c[col('label')] ?? '').trim();
      if (!label) return [];
      const forms = col('forms') >= 0 ? (c[col('forms')] ?? '').split('|').map((s) => s.trim()).filter(Boolean) : [];
      const w = col('weight') >= 0 ? Number((c[col('weight')] ?? '').replace(',', '.')) : NaN;
      const expr = col('expression') >= 0 ? (c[col('expression')] ?? '').trim() : '';
      return [{ label, ...(forms.length ? { forms } : {}), ...(Number.isFinite(w) && (c[col('weight')] ?? '').trim() ? { weight: w } : {}), ...(expr ? { expr } : {}) }];
    });
  }
  return parseEntries(text);
}

export function WordListsView({ t, lists, onChange }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SELECTED_KEY);
    } catch {
      return null;
    }
  });
  const selected = lists.find((l) => l.id === selectedId) ?? lists[0] ?? null;
  useEffect(() => {
    try {
      if (selected) localStorage.setItem(SELECTED_KEY, selected.id);
    } catch {
      // ignore storage errors
    }
  }, [selected]);

  // The editor works on a draft; it is written to the list after a short pause and before a search.
  const [draftName, setDraftName] = useState(selected?.name ?? '');
  const [draftText, setDraftText] = useState(selected ? formatEntries(selected.entries) : '');
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    setDraftName(selected?.name ?? '');
    setDraftText(selected ? formatEntries(selected.entries) : '');
    setConfirmDelete(false);
    // Only when another list is chosen, not on every write of the same list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected?.id]);

  const draftEntries = useMemo(() => parseEntries(draftText), [draftText]);
  const commit = () => {
    if (!selected) return lists;
    const name = draftName.trim() || selected.name;
    const same = name === selected.name && formatEntries(draftEntries) === formatEntries(selected.entries);
    if (same) return lists;
    const next = lists.map((l) => (l.id === selected.id ? { ...l, name, entries: draftEntries, updatedAt: Date.now() } : l));
    onChange(next);
    return next;
  };
  const commitRef = useRef(commit);
  commitRef.current = commit;
  useEffect(() => {
    const id = window.setTimeout(() => commitRef.current(), 500);
    return () => window.clearTimeout(id);
  }, [draftName, draftText]);

  const create = (entries = parseEntries(''), name?: string, source: WordList['source'] = { kind: 'manual' }) => {
    const base = name ?? t.wordListNewName;
    const taken = new Set(lists.map((l) => wordListHandle(l.name)));
    let label = base;
    for (let i = 2; taken.has(wordListHandle(label)); i++) label = `${base} ${i}`;
    const now = Date.now();
    const list: WordList = { id: newWordListId(), name: label, entries, source, createdAt: now, updatedAt: now };
    onChange([list, ...commit()]);
    setSelectedId(list.id);
  };

  /** Lists from a JSON file: added as new lists, a taken name gets a number. */
  const addLists = (read: ReturnType<typeof readWordListsJson>) => {
    const current = commit();
    const taken = new Set(current.map((l) => wordListHandle(l.name)));
    const now = Date.now();
    const added = read.map((l): WordList => {
      let name = l.name;
      for (let i = 2; taken.has(wordListHandle(name)); i++) name = `${l.name} ${i}`;
      taken.add(wordListHandle(name));
      return { ...l, id: newWordListId(), name, createdAt: now, updatedAt: now };
    });
    onChange([...added, ...current]);
    setSelectedId(added[0].id);
  };
  const saveJson = (which: WordList[], name: string) =>
    downloadBlob(new Blob([wordListsJson(which)], { type: 'application/json' }), `${name}.wordlists.json`);

  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const onFile = async (file: File) => {
    const text = await file.text();
    setFileError(null);
    if (/\.json$/i.test(file.name) || /^\s*\{\s*"/.test(text)) {
      try {
        const read = readWordListsJson(text);
        if (read.length === 0) throw new Error('empty');
        addLists(read);
      } catch {
        setFileError(t.wordListBadJson(file.name));
      }
      return;
    }
    const entries = entriesFromFile(text);
    create(entries, file.name.replace(/\.[^.]+$/, ''), { kind: 'upload' });
  };

  const remove = () => {
    if (!selected) return;
    onChange(lists.filter((l) => l.id !== selected.id));
    setSelectedId(null);
  };

  const handle = wordListHandle(draftName || selected?.name || '');
  const clash = !!selected && lists.some((l) => l.id !== selected.id && wordListHandle(l.name) === handle);
  const kindLabel = (l: WordList) => t.wordListKind(wordListKind(l));
  const canGroup = !!selected && listOrGroup({ ...selected, entries: draftEntries }) !== '';

  /** Expressions and phrases cannot join the @@ group. */
  const groupLeavesOut = draftEntries.some((e) => e.expr || entryForms(e).some((f) => /\s/.test(f.trim())));
  // How the list is written in the search field, with one of its own entries as the example.
  const entryHandle = draftEntries.length > 1 ? draftEntries.map((e) => wordListHandle(e.label)).find(Boolean) : undefined;

  return (
    <div className="panel-inner wordlists">
      <div className="panel-head wordlists-head">
        <ViewTileSlot />
        <span className="muted">{t.wordListCount(lists.length)}</span>
        <div className="wordlists-head-actions">
          <button type="button" className="btn-tiny" onClick={() => create()}>
            {t.wordListNew}
          </button>
          <button type="button" className="btn-tiny" onClick={() => fileRef.current?.click()}>
            {t.wordListUpload}
          </button>
          {lists.length > 1 && (
            <button type="button" className="btn-tiny" onClick={() => saveJson(commit(), 'ordlister')}>
              {t.wordListDownloadAll}
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept=".json,.txt,.tsv,.csv,application/json,text/plain,text/tab-separated-values"
            hidden
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              if (f) void onFile(f);
            }}
          />
        </div>
      </div>

      {fileError && (
        <div role="alert" className="error-banner">
          {fileError}
        </div>
      )}

      {lists.length === 0 ? (
        <div className="card-box wordlists-empty">
          <p>{t.wordListEmpty}</p>
          <pre className="wordlists-format">{t.wordListFormat}</pre>
          <button type="button" className="btn-primary" onClick={() => create()}>
            {t.wordListNew}
          </button>
        </div>
      ) : (
        <div className="wordlists-body">
          <ul className="wordlists-index card-box" aria-label={t.tabWordLists}>
            {lists.map((l) => (
              <li key={l.id}>
                <button
                  type="button"
                  className={l.id === selected?.id ? 'active' : ''}
                  aria-current={l.id === selected?.id ? 'true' : undefined}
                  onClick={() => {
                    commit();
                    setSelectedId(l.id);
                  }}
                >
                  <strong>{l.name}</strong>
                  <span className="muted">
                    @{wordListHandle(l.name)} · {t.wordListEntries(l.entries.length)} · {kindLabel(l)}
                  </span>
                </button>
              </li>
            ))}
          </ul>

          {selected && (
            <section className="wordlists-editor card-box" aria-label={selected.name}>
              <div className="field-stack">
                <label htmlFor="wordlist-name">{t.wordListName}</label>
                <input id="wordlist-name" value={draftName} onChange={(e) => setDraftName(e.target.value)} onBlur={commit} />
                {clash && <span className="wordlists-clash">{t.wordListClash(handle)}</span>}
              </div>
              {!clash && handle && (
                <div className="wordlists-usage">
                  <span className="muted">{t.wordListUsage}</span>
                  <dl>
                    <dt>@{handle}</dt>
                    <dd>{t.wordListUsageEach}</dd>
                    {canGroup && (
                      <>
                        <dt>@@{handle}</dt>
                        <dd>{groupLeavesOut ? t.wordListUsageGroupPart : t.wordListUsageGroup}</dd>
                      </>
                    )}
                    {entryHandle && (
                      <>
                        <dt>
                          @{handle}:{entryHandle}
                        </dt>
                        <dd>{t.wordListUsageEntry}</dd>
                      </>
                    )}
                  </dl>
                </div>
              )}
              <div className="field-stack">
                <label htmlFor="wordlist-entries">
                  {t.wordListEntriesLabel} <span className="muted">({t.wordListEntries(draftEntries.length)})</span>
                </label>
                <textarea
                  id="wordlist-entries"
                  className="wordlists-text"
                  rows={10}
                  spellCheck={false}
                  value={draftText}
                  placeholder={t.wordListFormat}
                  onChange={(e) => setDraftText(e.target.value)}
                  onBlur={commit}
                />
              </div>
              <details className="wordlists-help">
                <summary>{t.wordListFormatTitle}</summary>
                <pre className="wordlists-format">{t.wordListFormat}</pre>
              </details>
              {selected.source && selected.source.kind !== 'manual' && (
                <p className="muted wordlists-source">
                  {t.wordListSource(selected.source.kind, selected.source.corpusLabel, selected.source.query, selected.source.measure)}
                </p>
              )}
              {draftEntries.length > 0 && (
                <p className="muted wordlists-preview">
                  {t.wordListPreview}: <code>{draftEntries.slice(0, 6).map(entryExpression).join(', ')}{draftEntries.length > 6 ? ', …' : ''}</code>
                </p>
              )}
              <div className="wordlists-actions">
                <button
                  type="button"
                  className="btn-tiny"
                  disabled={draftEntries.length === 0}
                  onClick={() => saveJson([{ ...selected, name: draftName.trim() || selected.name, entries: draftEntries }], handle || 'ordliste')}
                >
                  {t.wordListDownload}
                </button>
                <button
                  type="button"
                  className="btn-tiny"
                  title={t.wordListDownloadTsvTitle}
                  disabled={draftEntries.length === 0}
                  onClick={() =>
                    downloadBlob(
                      new Blob([wordListTsv({ ...selected, name: draftName, entries: draftEntries })], { type: 'text/tab-separated-values' }),
                      `${handle || 'ordliste'}.tsv`
                    )
                  }
                >
                  {t.wordListDownloadTsv}
                </button>
                {confirmDelete ? (
                  <>
                    <button type="button" className="btn-tiny danger" onClick={remove}>
                      {t.wordListDeleteConfirm}
                    </button>
                    <button type="button" className="btn-tiny" onClick={() => setConfirmDelete(false)}>
                      {t.wordListCancel}
                    </button>
                  </>
                ) : (
                  <button type="button" className="btn-tiny" onClick={() => setConfirmDelete(true)}>
                    {t.wordListDelete}
                  </button>
                )}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
