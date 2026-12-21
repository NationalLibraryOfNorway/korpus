import { UiStrings } from '../i18n';
import { WordList, wordListHandle } from '../wordLists';

/** The @name being written at the caret, if any: where it starts, the @ or @@, and the part typed so far. */
export function wordListTokenAt(text: string, caret: number): { start: number; at: string; partial: string } | null {
  const m = text.slice(0, caret).match(/(^|[\s,(])(@@?)([\p{L}\p{N}_-]*)$/u);
  if (!m) return null;
  return { start: caret - m[2].length - m[3].length, at: m[2], partial: m[3].toLowerCase() };
}

/** The lists whose handle starts with (or else contains) what has been typed. */
export function matchingWordLists(lists: WordList[], partial: string): WordList[] {
  const starts = lists.filter((l) => wordListHandle(l.name).startsWith(partial));
  const inside = lists.filter((l) => !starts.includes(l) && wordListHandle(l.name).includes(partial));
  return [...starts, ...inside].slice(0, 8);
}

interface Props {
  t: UiStrings;
  id: string;
  matches: WordList[];
  at: string;
  active: number;
  onPick: (list: WordList) => void;
  onOpenView: () => void;
}

/** Under the search field while an @name is written: the word lists that fit, and the way to the view. */
export function WordListSuggest({ t, id, matches, at, active, onPick, onOpenView }: Props) {
  return (
    <ul className="wordlist-suggest" id={id} role="listbox" aria-label={t.tabWordLists}>
      {matches.map((l, i) => (
        <li key={l.id} role="option" aria-selected={i === active} className={i === active ? 'active' : ''}>
          <button
            type="button"
            tabIndex={-1}
            // Keep the focus in the search field.
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onPick(l)}
          >
            <code>
              {at}
              {wordListHandle(l.name)}
            </code>
            <span className="muted">
              {l.name} · {t.wordListEntries(l.entries.length)}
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
