import { UiStrings } from '../i18n';
import { WordEntry, WordList, entryExpression, wordListHandle } from '../wordLists';

/** A list, or one entry of it, that fits what has been typed. */
export interface WordListMatch {
  /** What stands after @: name or name:entry. */
  handle: string;
  list: WordList;
  entry?: WordEntry;
}

/** The @name being written at the caret, if any: where it starts, the @ or @@, and the part typed so far. */
export function wordListTokenAt(text: string, caret: number): { start: number; at: string; partial: string } | null {
  const m = text.slice(0, caret).match(/(^|[\s,(])(@@?)([\p{L}\p{N}_-]*(?::[\p{L}\p{N}_-]*)?)$/u);
  if (!m) return null;
  return { start: caret - m[2].length - m[3].length, at: m[2], partial: m[3].toLowerCase() };
}

function entryMatches(list: WordList, partial: string): WordListMatch[] {
  const name = wordListHandle(list.name);
  const seen = new Set<string>();
  return list.entries.flatMap((entry) => {
    const h = wordListHandle(entry.label);
    if (!h || seen.has(h) || !h.startsWith(partial)) return [];
    seen.add(h);
    return [{ handle: `${name}:${h}`, list, entry }];
  });
}

/**
 * The lists whose handle starts with (or else contains) what has been typed. After a finished name
 * its entries follow; after name: only the entries.
 */
export function matchingWordLists(lists: WordList[], partial: string): WordListMatch[] {
  const colon = partial.indexOf(':');
  if (colon >= 0) {
    const list = lists.find((l) => wordListHandle(l.name) === partial.slice(0, colon));
    return list ? entryMatches(list, partial.slice(colon + 1)).slice(0, 12) : [];
  }
  const starts = lists.filter((l) => wordListHandle(l.name).startsWith(partial));
  const inside = lists.filter((l) => !starts.includes(l) && wordListHandle(l.name).includes(partial));
  return [...starts, ...inside].slice(0, 8).flatMap((list) => {
    const handle = wordListHandle(list.name);
    const entries = handle === partial && list.entries.length > 1 ? entryMatches(list, '').slice(0, 6) : [];
    return [{ handle, list }, ...entries];
  });
}

interface Props {
  t: UiStrings;
  id: string;
  matches: WordListMatch[];
  at: string;
  active: number;
  onPick: (match: WordListMatch) => void;
  onOpenView: () => void;
}

/** Under the search field while an @name is written: the word lists that fit, and the way to the view. */
export function WordListSuggest({ t, id, matches, at, active, onPick, onOpenView }: Props) {
  return (
    <ul className="wordlist-suggest" id={id} role="listbox" aria-label={t.tabWordLists}>
      {matches.map((m, i) => (
        <li key={`${m.list.id}:${m.handle}`} role="option" aria-selected={i === active} className={i === active ? 'active' : ''}>
          <button
            type="button"
            tabIndex={-1}
            // Keep the focus in the search field.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(m)}
          >
            <code>
              {at}
              {m.handle}
            </code>
            <span className="muted">
              {m.entry ? entryExpression(m.entry) : `${m.list.name} · ${t.wordListEntries(m.list.entries.length)}`}
            </span>
          </button>
        </li>
      ))}
      {matches.length === 0 && <li className="wordlist-suggest-none muted">{t.wordListNoneMatch}</li>}
      <li
        role="option"
        aria-selected={active === matches.length}
        className={`wordlist-suggest-open${active === matches.length ? ' active' : ''}`}
      >
        <button type="button" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={onOpenView}>
          ❝ {t.wordListOpenView}
        </button>
      </li>
    </ul>
  );
}
