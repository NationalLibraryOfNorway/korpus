/**
 * Word lists: named lists of words, phrases and search expressions, kept in IndexedDB beside the
 * corpora. One structure covers four kinds of list:
 *   1. plain words or phrases (only `label`),
 *   2. words with alternatives (`forms`: an OR of the forms),
 *   3. weighted lists (`weight`: a frequency, G, a p value …),
 *   4. lists of search expressions (`expr`).
 * Inside an entry the forms are an OR; the list is an OR of its entries. A list is used in the
 * search field as `@name` (one expression per entry), `@@name` (the whole list as one OR group) or
 * `@name:entry` (one entry).
 */

import { decodeEscapedChars, splitSearchExpressions, splitTopLevelOr } from './api';

export interface WordEntry {
  /** The word, the phrase, or the name of the entry. */
  label: string;
  /** Alternatives that count as the entry (an OR): sove, sover, sov, sovet. */
  forms?: string[];
  /** A weight: frequency, G, p value, a score of one's own. */
  weight?: number;
  /** A whole search expression, used as it stands. */
  expr?: string;
}

export interface WordListSource {
  kind: 'manual' | 'upload' | 'collocations' | 'cluster';
  /** The corpus the list was made from, if any. */
  corpusLabel?: string;
  /** The search expression the list was made from, if any. */
  query?: string;
  /** What the weights are (G, ratio, frequency …). */
  measure?: string;
}

export interface WordList {
  id: string;
  name: string;
  entries: WordEntry[];
  source?: WordListSource;
  note?: string;
  createdAt: number;
  updatedAt: number;
}

const LOCAL_KEY = 'neo-dhlab-wordlists';

export function loadLocalWordLists(): WordList[] {
  try {
    const v = JSON.parse(localStorage.getItem(LOCAL_KEY) ?? '[]');
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function saveLocalWordLists(lists: WordList[]): void {
  try {
    localStorage.setItem(LOCAL_KEY, JSON.stringify(lists));
  } catch {
    // ignore storage errors
  }
}

/** The name as written after @ in the search field: lower case, spaces as underscores. */
export function wordListHandle(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '_')
    .replace(/[^\p{L}\p{N}_-]/gu, '');
}

const isMultiword = (s: string) => /\s/.test(s.trim());
const quoted = (s: string) => (isMultiword(s) ? `"${s.trim()}"` : s.trim());

/** The forms an entry stands for (the label itself when there are no alternatives). */
export function entryForms(e: WordEntry): string[] {
  return e.forms && e.forms.length > 0 ? e.forms : [e.label];
}

/** One entry as a search expression of its own. */
export function entryExpression(e: WordEntry): string {
  if (e.expr) return e.expr;
  const forms = entryForms(e);
  if (forms.length === 1) return quoted(forms[0]);
  // An OR group holds single words; phrases among the forms go as their own lines.
  const single = forms.filter((f) => !isMultiword(f));
  return single.length > 0 ? single.join('|') : quoted(forms[0]);
}

/** The single words of the whole list as one OR group (phrases and expressions cannot join one). */
export function listOrGroup(list: WordList): string {
  const words = new Set<string>();
  for (const e of list.entries) {
    if (e.expr) continue;
    for (const f of entryForms(e)) if (!isMultiword(f)) words.add(f.trim());
  }
  return [...words].join('|');
}

/** Entries as they are picked in the search field, @list:entry: the label in handle form. */
export function findEntry(list: WordList, handle: string): WordEntry | undefined {
  const h = handle.toLowerCase();
  return list.entries.find((e) => wordListHandle(e.label) === h);
}

/**
 * Entries as one expression: single words as one OR group, each phrase and each search expression as an
 * operand of its own ({…} holds an expression together). What the parser reads as one search per part.
 */
export function entriesUnion(entries: WordEntry[]): string {
  const words = listOrGroup({ entries } as WordList);
  const wholes = new Set<string>();
  for (const e of entries) {
    if (e.expr) wholes.add(`{${e.expr}}`);
    else for (const f of entryForms(e)) if (isMultiword(f)) wholes.add(quoted(f));
  }
  if (wholes.size === 0) return words;
  if (wholes.size === 1 && !words) return [...wholes][0].replace(/^\{([\s\S]*)\}$/, '$1');
  return [...wholes, ...(words ? [words] : [])].join(' OR ');
}

/** @name, @@name, @name:entry or @@name:entry. */
const LIST_REF = '(@@?)([\\p{L}\\p{N}_-]+)(?::([\\p{L}\\p{N}_-]+))?';

/** A reference that cannot be used as written: an unknown entry, an expression inside a larger one, or no single words to group. */
export interface WordListRefError {
  kind: 'no-entry' | 'expression' | 'no-words';
  list: string;
  entry: string;
}

/**
 * Replaces @name and @@name in the search text with the list's words.
 * A standalone @name (a whole comma-separated expression) becomes one expression per entry;
 * @@name becomes one expression for the whole list (OR between everything on it, see entriesUnion), and so
 * does a name that is one side of an OR: @name:a OR @name:b.
 * @name inside a larger expression becomes one OR group of the list's single words.
 * @name:entry is one entry of the list: its own expression when it stands alone, else its forms as
 * an OR group (an entry that is a whole search expression cannot have other words beside it).
 * Unknown names are left as they are; a known list that cannot be used as written is reported in `errors`.
 * `labels` has one name per expression of the new text (null where nothing was replaced): the
 * entry's label for a standalone @name, else the expression as written, so results are named by it.
 */
export function expandWordListsLabeled(
  text: string,
  lists: WordList[]
): { text: string; labels: (string | null)[] | null; errors: (WordListRefError | null)[] } {
  if (!text.includes('@') || lists.length === 0) return { text, labels: null, errors: [] };
  const byHandle = new Map(lists.map((l) => [wordListHandle(l.name), l]));
  const ref = new RegExp(LIST_REF, 'gu');
  const alone = new RegExp(`^${LIST_REF}$`, 'u');
  const exprs: string[] = [];
  const labels: (string | null)[] = [];
  const errors: (WordListRefError | null)[] = [];
  let changed = false;
  for (const part of splitSearchExpressions(text)) {
    const shown = decodeEscapedChars(part);
    const m = part.match(alone);
    const whole = m ? byHandle.get(m[2].toLowerCase()) : undefined;
    if (m && whole && m[3]) {
      const entry = findEntry(whole, m[3]);
      if (entry) {
        changed = true;
        exprs.push(entryExpression(entry));
        labels.push(shown);
        errors.push(null);
        continue;
      }
    } else if (m && m[1] === '@' && whole && whole.entries.length > 0) {
      changed = true;
      for (const e of whole.entries) {
        exprs.push(entryExpression(e));
        labels.push(e.label);
        errors.push(null);
      }
      continue;
    }
    // Where every reference is a whole side of an OR (or the whole text), whole expressions fit too.
    const sides = splitTopLevelOr(part);
    if (sides.some((s) => alone.test(s))) {
      let used = false;
      const joined = sides.map((s) => {
        const r = s.match(alone);
        const list = r ? byHandle.get(r[2].toLowerCase()) : undefined;
        const entry = list && r![3] ? findEntry(list, r![3]) : undefined;
        if (!list || (r![3] && !entry)) return s;
        const union = entriesUnion(entry ? [entry] : list.entries);
        if (!union) return s;
        used = true;
        // One expression among several sides keeps its braces.
        return entry?.expr && sides.length > 1 ? `{${entry.expr}}` : union;
      });
      if (used && !joined.some((s) => /@/.test(s) && new RegExp(LIST_REF, 'u').test(s) && s.startsWith('@'))) {
        changed = true;
        exprs.push(joined.join(' OR '));
        labels.push(shown);
        errors.push(null);
        continue;
      }
    }
    let hit = false;
    let error: WordListRefError | null = null;
    const out = part.replace(ref, (all, _at: string, name: string, entryName?: string) => {
      const list = byHandle.get(name.toLowerCase());
      if (!list) return all;
      let entries = list.entries;
      if (entryName) {
        const entry = findEntry(list, entryName);
        if (!entry || entry.expr) {
          error = { kind: entry ? 'expression' : 'no-entry', list: wordListHandle(list.name), entry: entryName };
          return all;
        }
        entries = [entry];
      }
      const group = listOrGroup({ ...list, entries });
      if (!group) {
        error = { kind: 'no-words', list: wordListHandle(list.name), entry: entryName ?? '' };
        return all;
      }
      hit = true;
      return group;
    });
    changed ||= hit || error !== null;
    exprs.push(out);
    labels.push(hit || error ? shown : null);
    errors.push(error);
  }
  return changed ? { text: exprs.join(', '), labels, errors } : { text, labels: null, errors: [] };
}

/** The search text with @name and @@name replaced (see expandWordListsLabeled). */
export function expandWordLists(text: string, lists: WordList[]): string {
  return expandWordListsLabeled(text, lists).text;
}

/**
 * Reads entries from text, one per line:
 *   sove                         a word
 *   god morgen                   a phrase
 *   sove: sover, sov, sovet      a word with alternatives
 *   krig ; 12.4                  a weight after a semicolon or a tab
 *   fred = NEAR(fred krig, 5)    a named search expression
 *   = NEAR(fred krig, 5)         a search expression
 * Empty lines and lines starting with # are skipped.
 */
export function parseEntries(text: string): WordEntry[] {
  const out: WordEntry[] = [];
  for (const raw of text.split(/\r?\n/)) {
    let line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    let weight: number | undefined;
    const w = line.match(/^(.*?)(?:\t+|\s*;\s*)(-?\d+(?:[.,]\d+)?(?:e-?\d+)?)\s*$/i);
    if (w) {
      weight = Number(w[2].replace(',', '.'));
      line = w[1].trim();
    }
    const eq = line.match(/^(.*?)\s*=\s*(.+)$/);
    if (eq) {
      const expr = eq[2].trim();
      out.push({ label: eq[1].trim() || expr, expr, ...(weight != null ? { weight } : {}) });
      continue;
    }
    const colon = line.match(/^([^:]+):\s*(.*)$/);
    if (colon) {
      const label = colon[1].trim();
      const forms = colon[2]
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      out.push({ label, ...(forms.length ? { forms } : {}), ...(weight != null ? { weight } : {}) });
      continue;
    }
    if (line) out.push({ label: line, ...(weight != null ? { weight } : {}) });
  }
  return out;
}

/** The entries written back as text, in the format parseEntries reads. */
export function formatEntries(entries: WordEntry[]): string {
  return entries
    .map((e) => {
      let s = e.expr ? (e.label && e.label !== e.expr ? `${e.label} = ${e.expr}` : `= ${e.expr}`) : e.label;
      if (!e.expr && e.forms && e.forms.length) s += `: ${e.forms.join(', ')}`;
      if (e.weight != null) s += `\t${e.weight}`;
      return s;
    })
    .join('\n');
}

/** What kind of list it is, for the label on its card. */
export function wordListKind(list: WordList): 'words' | 'forms' | 'weighted' | 'expressions' {
  if (list.entries.some((e) => e.expr)) return 'expressions';
  if (list.entries.some((e) => e.weight != null)) return 'weighted';
  if (list.entries.some((e) => e.forms && e.forms.length > 0)) return 'forms';
  return 'words';
}

/** A tab-separated table of the list (label, forms, weight, expression), for download. */
export function wordListTsv(list: WordList): string {
  const rows = [['label', 'forms', 'weight', 'expression']];
  for (const e of list.entries) rows.push([e.label, (e.forms ?? []).join('|'), e.weight != null ? String(e.weight) : '', e.expr ?? '']);
  return rows.map((r) => r.map((c) => c.replace(/[\t\n]/g, ' ')).join('\t')).join('\n') + '\n';
}

export const WORD_LISTS_FORMAT = 'neo-dhlab.wordlists';
export const WORD_LISTS_VERSION = 1;

/** Word lists as JSON: everything a list holds, one or many lists in a file. */
export function wordListsJson(lists: WordList[]): string {
  return JSON.stringify(
    {
      format: WORD_LISTS_FORMAT,
      version: WORD_LISTS_VERSION,
      lists: lists.map(({ name, entries, source, note }) => ({
        name,
        entries,
        ...(source ? { source } : {}),
        ...(note ? { note } : {}),
      })),
    },
    null,
    2
  );
}

/** Reads the file wordListsJson writes; throws when it is something else. */
export function readWordListsJson(text: string): Pick<WordList, 'name' | 'entries' | 'source' | 'note'>[] {
  const data = JSON.parse(text) as { format?: unknown; version?: unknown; lists?: unknown };
  if (data?.format !== WORD_LISTS_FORMAT || !Array.isArray(data.lists)) throw new Error('not a word list file');
  if (typeof data.version !== 'number' || data.version > WORD_LISTS_VERSION) throw new Error('unknown version');
  return data.lists.flatMap((l: Partial<WordList> | null) => {
    if (!l || typeof l.name !== 'string' || !Array.isArray(l.entries)) return [];
    const entries = l.entries.flatMap((e: Partial<WordEntry> | null): WordEntry[] => {
      if (!e || typeof e.label !== 'string' || !e.label.trim()) return [];
      const forms = Array.isArray(e.forms) ? e.forms.filter((f): f is string => typeof f === 'string' && f.trim() !== '') : [];
      return [
        {
          label: e.label,
          ...(forms.length ? { forms } : {}),
          ...(typeof e.weight === 'number' && Number.isFinite(e.weight) ? { weight: e.weight } : {}),
          ...(typeof e.expr === 'string' && e.expr.trim() ? { expr: e.expr } : {}),
        },
      ];
    });
    return [
      {
        name: l.name,
        entries,
        ...(l.source && typeof l.source.kind === 'string' ? { source: l.source } : {}),
        ...(typeof l.note === 'string' ? { note: l.note } : {}),
      },
    ];
  });
}

export function newWordListId(): string {
  return `wl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
