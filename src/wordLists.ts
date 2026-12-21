/**
 * Word lists: named lists of words, phrases and search expressions, kept in IndexedDB beside the
 * corpora. One structure covers four kinds of list:
 *   1. plain words or phrases (only `label`),
 *   2. words with alternatives (`forms`: an OR of the forms),
 *   3. weighted lists (`weight`: a frequency, G, a p value …),
 *   4. lists of search expressions (`expr`).
 * Inside an entry the forms are an OR; the list is an OR of its entries. A list is used in the
 * search field as `@name` (one expression per entry) or `@@name` (the whole list as one OR group).
 */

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

/**
 * Replaces @name and @@name in the search text with the list's words.
 * A standalone @name (a whole comma-separated expression) becomes one expression per entry;
 * @@name, or @name inside a larger expression, becomes one OR group of the list's single words.
 * Unknown names are left as they are, so the parser reports them.
 */
export function expandWordLists(text: string, lists: WordList[]): string {
  if (!text.includes('@') || lists.length === 0) return text;
  const byHandle = new Map(lists.map((l) => [wordListHandle(l.name), l]));
  const ref = /(@@?)([\p{L}\p{N}_-]+)/gu;
  return text
    .split(',')
    .map((part) => {
      const m = part.trim().match(/^@([\p{L}\p{N}_-]+)$/u);
      if (m) {
        const list = byHandle.get(m[1].toLowerCase());
        if (list && list.entries.length > 0) return list.entries.map(entryExpression).join(', ');
        return part;
      }
      return part.replace(ref, (all, _at: string, name: string) => {
        const list = byHandle.get(name.toLowerCase());
        if (!list) return all;
        const group = listOrGroup(list);
        return group || all;
      });
    })
    .join(',');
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

export function newWordListId(): string {
  return `wl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
